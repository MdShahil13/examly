"""add option order to attempts

Revision ID: e35308ed609e
Revises: 74b28d8535f6
Create Date: 2026-09-03
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "e35308ed609e"
down_revision: Union[str, Sequence[str], None] = "74b28d8535f6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    op.add_column(
        "attempts",
        sa.Column(
            "option_order",
            sa.JSON(),
            nullable=True
        )
    )


def downgrade() -> None:
    """Downgrade schema."""

    op.drop_column(
        "attempts",
        "option_order"
    )