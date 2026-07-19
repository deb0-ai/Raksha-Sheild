import os
import json
import uuid
import datetime
import logging
import openpyxl
from sqlalchemy import select, text, Uuid, DateTime, JSON
from app.database.database import Base

logger = logging.getLogger("raksha_shield.database.excel_sync")

EXCEL_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "excel_storage"))

def serialize_value(val):
    if val is None:
        return None
    if isinstance(val, uuid.UUID):
        return str(val)
    if isinstance(val, (datetime.date, datetime.datetime)):
        return val.isoformat()
    if isinstance(val, (list, dict)):
        return json.dumps(val)
    return val

def deserialize_value(val, column_type):
    if val is None or val == "":
        return None
    
    # Check if column type is Uuid
    if isinstance(column_type, Uuid) or getattr(column_type, 'impl', None) and isinstance(column_type.impl, Uuid):
        try:
            return uuid.UUID(val) if isinstance(val, str) else val
        except Exception:
            return val

    # Check if column type is DateTime
    if isinstance(column_type, DateTime) or getattr(column_type, 'impl', None) and isinstance(column_type.impl, DateTime):
        if isinstance(val, str):
            try:
                # Replace 'Z' with UTC timezone offset
                clean_val = val
                if clean_val.endswith('Z'):
                    clean_val = clean_val[:-1] + '+00:00'
                return datetime.datetime.fromisoformat(clean_val)
            except Exception:
                return val
        return val
        
    # Check if column type is JSON
    if isinstance(column_type, JSON) or getattr(column_type, 'impl', None) and isinstance(column_type.impl, JSON):
        if isinstance(val, str):
            try:
                return json.loads(val)
            except Exception:
                return val
        return val

    # Boolean values
    if str(column_type) == 'BOOLEAN' or 'bool' in str(column_type).lower():
        if isinstance(val, str):
            return val.lower() in ('true', '1', 'yes')
        return bool(val)
        
    return val

def export_table_to_excel(db, model_class):
    """
    Exports a single database table to an Excel file.
    """
    try:
        if not os.path.exists(EXCEL_DIR):
            os.makedirs(EXCEL_DIR)
            
        table_name = model_class.__tablename__
        file_path = os.path.join(EXCEL_DIR, f"{table_name}.xlsx")
        
        columns = model_class.__table__.columns
        header = [col.name for col in columns]
        
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = table_name
        ws.append(header)
        
        # Query all rows in database
        stmt = select(model_class)
        rows = db.execute(stmt).scalars().all()
        for row in rows:
            row_data = []
            for col in columns:
                val = getattr(row, col.name)
                row_data.append(serialize_value(val))
            ws.append(row_data)
            
        wb.save(file_path)
        logger.info(f"Synchronized table '{table_name}' to Excel: {file_path} ({len(rows)} rows)")
    except Exception as e:
        logger.error(f"Error exporting table '{model_class.__name__}' to Excel: {e}")

def import_tables_from_excel(db):
    """
    Imports all Excel files into database tables on startup.
    Uses safe ordering to avoid foreign key violations.
    """
    try:
        if not os.path.exists(EXCEL_DIR):
            logger.info("No excel_storage directory found. Skipping Excel import.")
            return

        # Import all models dynamically to make sure they are in metadata
        from app.models import (
            user, complaint, audit_log, chat, counterfeit_case,
            fraud_entity, fraud_relation, investigation, notification,
            orchestrator, prediction, report, scam_analysis, xai
        )
        
        model_classes = [mapper.class_ for mapper in Base.registry.mappers]
        model_map = {model.__tablename__: model for model in model_classes if hasattr(model, '__tablename__')}
        
        # Order of operations (users, then complaints, etc. due to FK relations)
        load_order = [
            "users",
            "complaints",
            "predictions",
            "scam_analyses",
            "investigations",
            "counterfeit_cases",
            "reports",
            "notifications",
            "audit_logs",
            "ai_explanations",
            "fraud_entities",
            "fraud_relations",
            "workflow_executions",
            "agent_execution_logs",
            "chat_conversations",
            "chat_messages"
        ]

        # Get list of xlsx files
        files = os.listdir(EXCEL_DIR)
        excel_tables = []
        for f in files:
            if f.endswith(".xlsx"):
                excel_tables.append(f[:-5])
                
        if not excel_tables:
            logger.info("No Excel files found in excel_storage to import.")
            return

        # Sort tables so load_order is preserved, and others are placed afterwards
        sorted_tables = []
        for t in load_order:
            if t in excel_tables:
                sorted_tables.append(t)
        for t in excel_tables:
            if t not in sorted_tables:
                sorted_tables.append(t)

        # Deletions must occur in reverse order to prevent foreign key errors
        delete_order = list(reversed(sorted_tables))
        
        # Disable foreign key checks temporarily in SQLite for safe clear/reload
        is_sqlite = "sqlite" in str(db.bind.url)
        if is_sqlite:
            db.execute(text("PRAGMA foreign_keys = OFF"))
        else:
            db.execute(text("SET CONSTRAINTS ALL DEFERRED"))
            
        logger.info("Starting Excel data import/sync...")

        # Clear existing tables first in reverse dependency order
        for table_name in delete_order:
            model_class = model_map.get(table_name)
            if model_class:
                db.query(model_class).delete()
        db.commit()

        # Load tables in forward dependency order
        for table_name in sorted_tables:
            model_class = model_map.get(table_name)
            if not model_class:
                continue
                
            file_path = os.path.join(EXCEL_DIR, f"{table_name}.xlsx")
            if not os.path.exists(file_path):
                continue
                
            wb = openpyxl.load_workbook(file_path)
            ws = wb.active
            rows = list(ws.iter_rows(values_only=True))
            if not rows:
                continue
                
            headers = rows[0]
            data_rows = rows[1:]
            
            columns = model_class.__table__.columns
            col_type_map = {col.name: col.type for col in columns}
            
            row_count = 0
            for r in data_rows:
                if not any(r is not None and r != "" for r in r):  # skip completely empty rows
                    continue
                obj_data = {}
                for header_name, cell_val in zip(headers, r):
                    if header_name in col_type_map:
                        col_type = col_type_map[header_name]
                        obj_data[header_name] = deserialize_value(cell_val, col_type)
                
                db_obj = model_class(**obj_data)
                db.add(db_obj)
                row_count += 1
                
            db.commit()
            logger.info(f"Successfully loaded '{table_name}' table from Excel: {row_count} rows.")
            
        if is_sqlite:
            db.execute(text("PRAGMA foreign_keys = ON"))
        logger.info("Excel database import/sync complete.")
    except Exception as e:
        logger.error(f"Error during import_tables_from_excel: {e}")
        db.rollback()
