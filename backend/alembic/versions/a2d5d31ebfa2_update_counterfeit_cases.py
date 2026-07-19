"""update_counterfeit_cases

Revision ID: a2d5d31ebfa2
Revises: 67d5d31ebfa1
Create Date: 2026-07-17 19:15:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a2d5d31ebfa2'
down_revision: Union[str, Sequence[str], None] = '67d5d31ebfa1'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Alter complaint_id to be nullable
    op.alter_column('counterfeit_cases', 'complaint_id',
               existing_type=sa.Uuid(),
               nullable=True)
    
    # 2. Add user_id column as foreign key (made nullable=True initially to support migration of existing records)
    op.add_column('counterfeit_cases', sa.Column('user_id', sa.Uuid(), nullable=True))
    op.create_foreign_key('fk_counterfeit_cases_user_id', 'counterfeit_cases', 'users', ['user_id'], ['id'])
    
    # 3. Add detected_features JSON column
    op.add_column('counterfeit_cases', sa.Column('detected_features', sa.JSON(), nullable=True))
    
    # 4. Add missing_features JSON column
    op.add_column('counterfeit_cases', sa.Column('missing_features', sa.JSON(), nullable=True))
    
    # 5. Add ai_observation Text column
    op.add_column('counterfeit_cases', sa.Column('ai_observation', sa.Text(), nullable=True))
    
    # 6. Add recommendation Text column
    op.add_column('counterfeit_cases', sa.Column('recommendation', sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_constraint('fk_counterfeit_cases_user_id', 'counterfeit_cases', type_='foreignkey')
    op.drop_column('counterfeit_cases', 'user_id')
    op.drop_column('counterfeit_cases', 'recommendation')
    op.drop_column('counterfeit_cases', 'ai_observation')
    op.drop_column('counterfeit_cases', 'missing_features')
    op.drop_column('counterfeit_cases', 'detected_features')
    op.alter_column('counterfeit_cases', 'complaint_id',
               existing_type=sa.Uuid(),
               nullable=False)

