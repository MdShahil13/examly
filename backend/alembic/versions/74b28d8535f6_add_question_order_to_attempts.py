"""add question order to attempts

Revision ID: 74b28d8535f6
Revises: ad6d8efdb3f0
Create Date: 2026-09-03 11:08:09.836968

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '74b28d8535f6'
down_revision: Union[str, Sequence[str], None] = 'ad6d8efdb3f0'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    op.add_column(
        'attempts',
        sa.Column(
            'question_order',
            sa.JSON(),
            nullable=True
        )
    )


def downgrade() -> None:
    """Downgrade schema."""

    op.drop_column(
        'attempts',
        'question_order'
    )