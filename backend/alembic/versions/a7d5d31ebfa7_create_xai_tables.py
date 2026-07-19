"""create ai_explanations table

Revision ID: a7d5d31ebfa7
Revises: a6d5d31ebfa6
Create Date: 2026-07-17 20:15:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'a7d5d31ebfa7'
down_revision: Union[str, None] = 'a6d5d31ebfa6'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    op.create_table(
        'ai_explanations',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('complaint_id', sa.Uuid(), nullable=False),
        sa.Column('explanation_text', sa.Text(), nullable=False),
        sa.Column('keywords', sa.JSON(), nullable=False),
        sa.Column('risk_score_breakdown', sa.JSON(), nullable=False),
        sa.Column('confidence_explanation', sa.Text(), nullable=False),
        sa.Column('alternative_classifications', sa.JSON(), nullable=False),
        sa.Column('ai_limitations', sa.Text(), nullable=False),
        sa.Column('human_recommendation', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['complaint_id'], ['complaints.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_ai_explanations_complaint_id', 'ai_explanations', ['complaint_id'], unique=True)

def downgrade() -> None:
    op.drop_index('ix_ai_explanations_complaint_id', table_name='ai_explanations')
    op.drop_table('ai_explanations')
