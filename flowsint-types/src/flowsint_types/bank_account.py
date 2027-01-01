from typing import Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class BankAccount(FlowsintType):
    """Represents a bank account with financial and security information."""

    account_number: str = Field(
        ...,
        description="Bank account number",
        title="Account Number",
        json_schema_extra={"primary": True},
    )
    bank_name: Optional[str] = Field(None, description="Bank name", title="Bank Name")

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        parts = []
        if self.bank_name:
            parts.append(self.bank_name)
        parts.append(
            f"****{self.account_number[-4:]}"
            if len(self.account_number) > 4
            else self.account_number
        )
        self.nodeLabel = " - ".join(parts)
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse a bank account from a raw string."""
        return cls(account_number=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """BankAccount cannot be reliably detected from a single line of text."""
        return False
