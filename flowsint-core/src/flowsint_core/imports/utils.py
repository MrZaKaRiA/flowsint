import re

from flowsint_types import Phrase

from .entity_detection import detect_type
from .types import EntityPreview


def camel_to_screaming_snake(name: str) -> str:
    s1 = re.sub(r"(?<!^)(?=[A-Z])", "_", name)
    return s1.upper()


def create_entity_preview(row_value: str) -> EntityPreview:
    """
    Create an EntityPreview from a row of data.

    Args:
        row_value: string value of the entry
    Returns:
        EntityPreview, falling back to Phrase when no type accepts the value
    """
    detected = detect_type(row_value) or Phrase
    try:
        obj = detected.from_string(row_value)
    except Exception:
        detected, obj = Phrase, Phrase.from_string(row_value)
    return EntityPreview(obj=obj, detected_type=detected.__name__)
