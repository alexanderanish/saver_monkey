import uuid
from datetime import date, datetime, timezone

from sqlalchemy import String, Integer, Date, DateTime, ForeignKey, Text, Index
from sqlalchemy import Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

TransactionType = SAEnum(
    "expense", "income", "transfer", "saving", name="transaction_type", create_constraint=True
)
TransactionSource = SAEnum(
    "email", "sms", "manual", name="transaction_source", create_constraint=True
)


class Transaction(Base):
    __tablename__ = "transactions"
    __table_args__ = (
        Index("ix_txn_user_date", "user_id", "transaction_date"),
        Index("ix_txn_user_cat_date", "user_id", "category_id", "transaction_date"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), nullable=False)
    category_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("categories.id"), nullable=True
    )
    amount: Mapped[int] = mapped_column(Integer, nullable=False)  # paise
    type: Mapped[str] = mapped_column(TransactionType, nullable=False)
    description: Mapped[str | None] = mapped_column(String(500), nullable=True)
    merchant: Mapped[str | None] = mapped_column(String(200), nullable=True)
    source: Mapped[str] = mapped_column(TransactionSource, default="manual")
    raw_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    transaction_date: Mapped[date] = mapped_column(Date, nullable=False)
    bank_name: Mapped[str | None] = mapped_column(String(50), nullable=True)
    account_last4: Mapped[str | None] = mapped_column(String(4), nullable=True)
    points_awarded: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
