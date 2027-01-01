import re
from typing import Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type

# Map of hex-hash length -> the File field that should hold it.
_HASH_LENGTH_TO_FIELD = {
    32: "hash_md5",
    40: "hash_sha1",
    64: "hash_sha256",
}
_HASH_RE = re.compile(r"^[0-9a-fA-F]+$")


def _hash_field_for(value: str) -> Optional[str]:
    """Return the File hash field name for an MD5/SHA1/SHA256 hex string, else None."""
    value = value.strip()
    if not _HASH_RE.match(value):
        return None
    return _HASH_LENGTH_TO_FIELD.get(len(value))


@flowsint_type
class File(FlowsintType):
    """Represents a file with metadata, type information, and security assessment."""

    filename: str = Field(
        ...,
        description="File name",
        title="Filename",
        json_schema_extra={"primary": True},
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        self.nodeLabel = self.filename
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse a file from a raw string.

        If the value is an MD5/SHA1/SHA256 hash, store it in the matching
        hash field as well as the filename (so the node keeps a label).
        """
        line = line.strip()
        hash_field = _hash_field_for(line)
        if hash_field:
            return cls(filename=line, **{hash_field: line.lower()})
        return cls(filename=line)

    @classmethod
    def detect(cls, line: str) -> bool:
        """Detect a file hash (MD5 / SHA1 / SHA256) from a single line.

        Only hashes are auto-detected; arbitrary filenames are too ambiguous
        to detect reliably, so non-hash values still return False.
        """
        return _hash_field_for(line) is not None
