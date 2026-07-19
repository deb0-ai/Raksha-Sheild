"""update notifications table

Revision ID: a4d5d31ebfa4
Revises: a3d5d31ebfa3
Create Date: 2026-07-17 19:50:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'a4d5d31ebfa4'
down_revision: Union[str, None] = 'a3d5d31ebfa3'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    # Add priority column
    op.add_column(
        'notifications',
        sa.Column('priority', sa.String(length=50), nullable=False, server_default='Medium')
    )
    # Add complaint_id column
    op.add_column(
        'notifications',
        sa.Column('complaint_id', sa.Uuid(), nullable=True)
    )
    # Create foreign key constraint
    op.create_foreign_key(
        'fk_notifications_complaint_id_complaints',
        'notifications',
        'complaints',
        ['complaint_id'],
        ['id'],
        ondelete='SET NULL'
    )

def downgrade() -> None:
    # Drop foreign key constraint
    op.drop_constraint('fk_notifications_complaint_id_complaints', 'notifications', type_='foreignkey')
    # Drop columns
    op.drop_column('notifications', 'complaint_id')
    op.drop_column('notifications', 'priority')
