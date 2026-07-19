"""create predictions table

Revision ID: a6d5d31ebfa6
Revises: a5d5d31ebfa5
Create Date: 2026-07-17 20:05:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'a6d5d31ebfa6'
down_revision: Union[str, None] = 'a5d5d31ebfa5'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    op.create_table(
        'predictions',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('prediction_type', sa.String(length=100), nullable=False),
        sa.Column('forecast_value', sa.Text(), nullable=False),
        sa.Column('confidence', sa.Float(), nullable=False, server_default='1.0'),
        sa.Column('model_version', sa.String(length=50), nullable=False, server_default='1.0.0'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_predictions_prediction_type', 'predictions', ['prediction_type'])

def downgrade() -> None:
    op.drop_index('ix_predictions_prediction_type', table_name='predictions')
    op.drop_table('predictions')
