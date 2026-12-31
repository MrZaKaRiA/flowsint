from typing import Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class Individual(FlowsintType):
    """Represents an individual person with comprehensive personal information."""

    first_name: Optional[str] = Field(
        None, description="First name of the individual", title="First Name"
    )
    last_name: Optional[str] = Field(
        None, description="Last name of the individual", title="Last Name"
    )
    full_name: Optional[str] = Field(
        None,
        description="Full name of the individual",
        title="Full Name",
        json_schema_extra={"primary": True},
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        # Use full_name if available, otherwise concatenate first and last name
        if self.full_name:
            self.nodeLabel = self.full_name
        elif self.first_name and self.last_name:
            self.nodeLabel = f"{self.first_name} {self.last_name}"
        elif self.first_name:
            self.nodeLabel = self.first_name
        elif self.last_name:
            self.nodeLabel = self.last_name
        self.full_name = self.nodeLabel
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse an individual from a raw string (full name).

        Splits the string on space to extract first_name and last_name.
        Example: "John Doe" -> first_name="John", last_name="Doe"
        """
        line = line.strip()
        parts = line.split(maxsplit=1)

        if len(parts) == 1:
            # Only one name provided, use it as first_name
            return cls(first_name=parts[0], last_name="")
        elif len(parts) >= 2:
            # At least two parts, first is first_name, rest is last_name
            return cls(first_name=parts[0], last_name=parts[1])
        else:
            # Empty string
            return cls(first_name="", last_name="")

    @classmethod
    def detect(cls, line: str) -> bool:
        """We can detect an individual only if we can split value in exactly 2 string"""
        line = line.strip()
        if not line:
            return False
        fullname = line.split(" ")
        if 2 <= len(fullname) <= 3:
            return True

        return False
