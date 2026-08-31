"""add students exam metadata and attempt tracking

Revision ID: ad6d8efdb3f0
Revises: 3cd9ecf19047
Create Date: 2026-08-31 09:22:02.776088

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "ad6d8efdb3f0"
down_revision: Union[str, Sequence[str], None] = "3cd9ecf19047"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    # Create students table
    op.create_table(
        "students",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("email", sa.String(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_index(
        op.f("ix_students_email"),
        "students",
        ["email"],
        unique=True,
    )

    op.create_index(
        op.f("ix_students_id"),
        "students",
        ["id"],
        unique=False,
    )

    # Add student information to attempts
    op.add_column(
        "attempts",
        sa.Column(
            "student_id",
            sa.Integer(),
            nullable=True,
        ),
    )

    # Add exam deadline
    op.add_column(
        "attempts",
        sa.Column(
            "deadline",
            sa.DateTime(),
            nullable=True,
        ),
    )

    # Existing attempts need a default warning count
    op.add_column(
        "attempts",
        sa.Column(
            "warning_count",
            sa.Integer(),
            nullable=False,
            server_default="0",
        ),
    )

    # Connect attempts to students
    op.create_foreign_key(
        "fk_attempts_student_id_students",
        "attempts",
        "students",
        ["student_id"],
        ["id"],
    )

    # Add JEE / NEET information
    op.add_column(
        "tests",
        sa.Column(
            "exam_type",
            sa.String(),
            nullable=False,
            server_default="JEE",
        ),
    )

    # Add subject information
    op.add_column(
        "tests",
        sa.Column(
            "subject",
            sa.String(),
            nullable=False,
            server_default="Physics",
        ),
    )

    # Add exam duration
    op.add_column(
        "tests",
        sa.Column(
            "duration_minutes",
            sa.Integer(),
            nullable=False,
            server_default="30",
        ),
    )


def downgrade() -> None:
    """Downgrade schema."""

    op.drop_column(
        "tests",
        "duration_minutes",
    )

    op.drop_column(
        "tests",
        "subject",
    )

    op.drop_column(
        "tests",
        "exam_type",
    )

    op.drop_constraint(
        "fk_attempts_student_id_students",
        "attempts",
        type_="foreignkey",
    )

    op.drop_column(
        "attempts",
        "warning_count",
    )

    op.drop_column(
        "attempts",
        "deadline",
    )

    op.drop_column(
        "attempts",
        "student_id",
    )

    op.drop_index(
        op.f("ix_students_id"),
        table_name="students",
    )

    op.drop_index(
        op.f("ix_students_email"),
        table_name="students",
    )

    op.drop_table("students")