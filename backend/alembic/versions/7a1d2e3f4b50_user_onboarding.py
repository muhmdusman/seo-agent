"""Store user profile and onboarding progress."""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision = "7a1d2e3f4b50"
down_revision = "6e8c7a4f2b10"
branch_labels = None
depends_on = None


def _has_column(table_name: str, column_name: str) -> bool:
    inspector = sa.inspect(op.get_bind())
    return any(column["name"] == column_name for column in inspector.get_columns(table_name))


def upgrade():
    if not _has_column("users", "full_name"):
        op.add_column("users", sa.Column("full_name", sa.String(length=200), nullable=True))
    if not _has_column("users", "avatar_url"):
        op.add_column("users", sa.Column("avatar_url", sa.String(length=1000), nullable=True))
    if not _has_column("users", "onboarding"):
        op.add_column(
            "users",
            sa.Column("onboarding", postgresql.JSONB(astext_type=sa.Text()), server_default="{}", nullable=False),
        )
    if not _has_column("users", "onboarding_completed_at"):
        op.add_column("users", sa.Column("onboarding_completed_at", sa.DateTime(timezone=True), nullable=True))
        # Existing accounts already know the product; don't push them through the wizard.
        op.execute("UPDATE users SET onboarding_completed_at = created_at WHERE onboarding_completed_at IS NULL")


def downgrade():
    for column in ("onboarding_completed_at", "onboarding", "avatar_url", "full_name"):
        if _has_column("users", column):
            op.drop_column("users", column)
