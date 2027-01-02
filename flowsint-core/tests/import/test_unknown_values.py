import json

from flowsint_core.imports import parse_import_file

SENTENCE = "France has Mistral AI and a fleet of nuclear reactors"


def _parse(nodes, edges=()):
    content = json.dumps({"nodes": nodes, "edges": list(edges)}).encode()
    return parse_import_file(content, "graph.json")


def test_unrecognised_value_becomes_a_phrase():
    result = _parse([{"id": "1", "label": SENTENCE}])

    preview = result.entities["Phrase"].results[0]
    assert preview.obj.nodeLabel == SENTENCE
    assert preview.obj.text == SENTENCE


def test_value_rejected_by_its_declared_type_becomes_a_phrase():
    result = _parse(
        [
            {"id": "1", "type": "ip", "label": "not an ip"},
            {"id": "2", "type": "domain", "label": "example.com"},
        ],
        [{"source": "1", "target": "2"}],
    )

    assert result.entities["Phrase"].results[0].obj.nodeLabel == "not an ip"
    assert "Domain" in result.entities
    assert [(e.from_id, e.to_id) for e in result.edges] == [("1", "2")]
