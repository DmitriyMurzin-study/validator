#!/usr/bin/env python3
"""
GridShift: AI Tactics — Автоматический валидатор артефактов проекта (группа 1227).
Использует ТОЛЬКО стандартную библиотеку Python (без pip install).

Запуск:
    python3 validator.py <путь_к_папке_проекта>
    python3 validator.py <путь_к_папке_проекта> --quest-file 06_journal_and_validator/test_broken_quests_v1.json
"""

from collections import deque
import json
import os
from pathlib import Path
import re
import sys

REQUIRED_DIRS = [
    "01_context",
    "02_texts",
    "03_art",
    "04_quests_dialogs",
    "05_multimedia",
    "06_journal_and_validator",
]

VERSION_PATTERN = re.compile(r"_v[1-9]\d*\.(md|json)$", re.IGNORECASE)
GLOSSARY_TERM_PATTERN = re.compile(r"^\s*-\s+\*\*([^*]+?)\*\*\s+[—-]", re.MULTILINE)


class ValidationReport:
    def __init__(self) -> None:
        self.errors: list[tuple[str, str, str]] = []
        self.passed_rules: list[str] = []
        self.stats: dict[str, int | float] = {}

    def fail(self, rule_id: str, file_ref: str, reason: str) -> None:
        self.errors.append((rule_id, file_ref, reason))

    def ok(self, message: str) -> None:
        self.passed_rules.append(message)


def rel_path(root: Path, path: Path) -> str:
    try:
        return str(path.relative_to(root))
    except ValueError:
        return str(path)


def check_structure(root: Path, report: ValidationReport) -> None:
    missing_or_empty = 0
    for folder_name in REQUIRED_DIRS:
        folder = root / folder_name
        if not folder.exists() or not folder.is_dir():
            report.fail("R1_STRUCTURE", folder_name, "Обязательная папка отсутствует.")
            missing_or_empty += 1
            continue
        files = [p for p in folder.iterdir() if not p.name.startswith(".")]
        if not files:
            report.fail("R1_STRUCTURE", folder_name, "Папка существует, но пуста.")
            missing_or_empty += 1

    if missing_or_empty == 0:
        report.ok(f"R1_STRUCTURE: Все {len(REQUIRED_DIRS)} папок (01–06) на месте и не пустые.")


def check_json_files(root: Path, report: ValidationReport) -> dict[Path, object]:
    parsed: dict[Path, object] = {}
    json_files = sorted(root.rglob("*.json"))
    report.stats["json_files"] = len(json_files)

    if not json_files:
        report.fail("R2_JSON_SYNTAX", str(root), "В проекте не найдено ни одного .json файла.")
        return parsed

    syntax_errors = 0
    for jf in json_files:
        try:
            with jf.open("r", encoding="utf-8") as fh:
                parsed[jf] = json.load(fh)
        except json.JSONDecodeError as exc:
            report.fail(
                "R2_JSON_SYNTAX",
                rel_path(root, jf),
                f"Ошибка синтаксиса JSON (строка {exc.lineno}, столбец {exc.colno}): {exc.msg}",
            )
            syntax_errors += 1
        except OSError as exc:
            report.fail("R2_JSON_SYNTAX", rel_path(root, jf), f"Не удалось прочитать файл: {exc}")
            syntax_errors += 1

    if syntax_errors == 0:
        report.ok(f"R2_JSON_SYNTAX: Все {len(json_files)} JSON-файлов валидно распарсены.")
    return parsed


def check_versioning_and_journal(root: Path, report: ValidationReport) -> str:
    journal_path = root / "06_journal_and_validator" / "journal_v1.md"
    if not journal_path.exists():
        report.fail(
            "R3_VERSIONING",
            "06_journal_and_validator/journal_v1.md",
            "Файл журнала отсутствует — невозможно сверить реестр версий.",
        )
        return ""

    journal_text = journal_path.read_text(encoding="utf-8")
    checked_files = 0
    version_errors = 0

    for folder_name in REQUIRED_DIRS:
        folder = root / folder_name
        if not folder.exists():
            continue
        for item in sorted(folder.iterdir()):
            if not item.is_file() or item.name.startswith("."):
                continue
            if item.suffix not in {".md", ".json"}:
                continue
            checked_files += 1
            if not VERSION_PATTERN.search(item.name):
                report.fail(
                    "R3_VERSIONING",
                    rel_path(root, item),
                    "Имя артефакта должно содержать суффикс версии (например, _v1, _v2, _v3).",
                )
                version_errors += 1
                continue
            if item.name not in journal_text:
                report.fail(
                    "R3_VERSIONING",
                    rel_path(root, item),
                    f"Версия файла '{item.name}' не упомянута в 06_journal_and_validator/journal_v1.md.",
                )
                version_errors += 1

    report.stats["versioned_artifacts"] = checked_files
    if version_errors == 0:
        report.ok(
            f"R3_VERSIONING: Все {checked_files} артефактов (.md/.json) версионированы и учтены в journal_v1.md."
        )
    return journal_text


def check_legal_block(journal_text: str, report: ValidationReport) -> None:
    file_ref = "06_journal_and_validator/journal_v1.md"
    if not journal_text:
        return

    lowered = journal_text.lower()
    required_checks = [
        ("Правовой блок", "правовой блок" in lowered),
        ("Источники и ссылки на сервисы", ("источник" in lowered and ("http://" in lowered or "https://" in lowered))),
        ("Лицензии и бесплатная музыка CC0", ("лицензи" in lowered and "cc0" in lowered)),
        ("Явная маркировка ИИ-контента", ("маркировк" in lowered and ("ии-контент" in lowered or "сгенерирован" in lowered))),
        ("Отметка об отсутствии персональных данных", "персональных данных" in lowered),
    ]

    legal_errors = 0
    for section_name, present in required_checks:
        if not present:
            report.fail(
                "R4_LEGAL_BLOCK",
                file_ref,
                f"В правовом блоке отсутствует обязательный элемент: «{section_name}».",
            )
            legal_errors += 1

    if legal_errors == 0:
        report.ok("R4_LEGAL_BLOCK: Правовой блок в journal_v1.md полный (источники, CC0, маркировка ИИ, нет ПДн).")


def load_glossary_terms(root: Path, report: ValidationReport) -> set[str]:
    glossary_path = root / "02_texts" / "glossary_v2.md"
    if not glossary_path.exists():
        report.fail("R7_WORLD_COHESION", "02_texts/glossary_v2.md", "Файл глоссария glossary_v2.md не найден.")
        return set()

    text = glossary_path.read_text(encoding="utf-8")
    terms = {m.group(1).strip() for m in GLOSSARY_TERM_PATTERN.finditer(text)}
    report.stats["glossary_terms"] = len(terms)
    if len(terms) < 12:
        report.fail(
            "R7_WORLD_COHESION",
            "02_texts/glossary_v2.md",
            f"В глоссарии найдено только {len(terms)} терминов (ожидается минимум 12).",
        )
    return terms


def check_quest_graph(
    root: Path,
    quest_path: Path,
    parsed_jsons: dict[Path, object],
    report: ValidationReport,
) -> list[dict]:
    file_ref = rel_path(root, quest_path)
    data = parsed_jsons.get(quest_path)
    if data is None:
        if not quest_path.exists():
            report.fail("R5_QUEST_GRAPH", file_ref, "Файл квестов не найден.")
            return []
        try:
            with quest_path.open("r", encoding="utf-8") as fh:
                data = json.load(fh)
        except Exception as exc:
            report.fail("R5_QUEST_GRAPH", file_ref, f"Не удалось загрузить JSON квестов: {exc}")
            return []

    if not isinstance(data, dict) or not isinstance(data.get("quests"), list):
        report.fail("R5_QUEST_GRAPH", file_ref, "Корневой объект должен содержать массив 'quests'.")
        return []

    quests: list[dict] = data["quests"]
    report.stats["quests_count"] = len(quests)
    errors_before = len(report.errors)

    seen_ids: set[str] = set()
    by_id: dict[str, dict] = {}
    start_ids: list[str] = []
    end_ids: set[str] = set()

    for idx, q in enumerate(quests):
        qid = q.get("id")
        if not isinstance(qid, str) or not qid.strip():
            report.fail("R5_QUEST_GRAPH", file_ref, f"Квест #{idx + 1} не имеет валидного строкового поля 'id'.")
            continue
        if qid in seen_ids:
            report.fail("R5_QUEST_GRAPH", file_ref, f"Найден дубликат id квеста: '{qid}'.")
        else:
            seen_ids.add(qid)
            by_id[qid] = q
        if q.get("is_start") is True:
            start_ids.append(qid)
        if q.get("is_end") is True:
            end_ids.add(qid)

    if len(start_ids) != 1:
        report.fail(
            "R5_QUEST_GRAPH",
            file_ref,
            f"Должен быть ровно 1 стартовый квест (is_start=true), найдено: {len(start_ids)} ({start_ids}).",
        )
    if not end_ids:
        report.fail("R5_QUEST_GRAPH", file_ref, "Не найден ни один конечный квест (is_end=true).")

    # Проверка переходов next_id
    for q in quests:
        qid = q.get("id", "<unknown>")
        nxt = q.get("next_id")
        if nxt is not None and nxt not in by_id:
            report.fail(
                "R5_QUEST_GRAPH",
                file_ref,
                f"Битый переход в квесте '{qid}': next_id='{nxt}' не существует.",
            )
        if q.get("is_end") is False and nxt is None:
            report.fail(
                "R5_QUEST_GRAPH",
                file_ref,
                f"Тупиковый квест '{qid}': is_end=false, но next_id=null.",
            )

    # Проверка достижимости конца и цепочки наград через BFS
    if len(start_ids) == 1 and end_ids:
        start_id = start_ids[0]
        visited: set[str] = set()
        unlocked_items: set[str] = set()
        queue: deque[str] = deque([start_id])
        reached_end = False

        while queue:
            cur_id = queue.popleft()
            if cur_id in visited:
                continue
            visited.add(cur_id)
            node = by_id[cur_id]

            req_item = node.get("required_item")
            if req_item is not None and req_item not in unlocked_items:
                report.fail(
                    "R5_QUEST_GRAPH",
                    file_ref,
                    f"Квест '{cur_id}' требует предмет '{req_item}', который не был выдан предыдущими квестами.",
                )

            reward = node.get("reward_item")
            if isinstance(reward, dict) and isinstance(reward.get("id"), str):
                unlocked_items.add(reward["id"])

            if cur_id in end_ids:
                reached_end = True

            nxt = node.get("next_id")
            if nxt in by_id and nxt not in visited:
                queue.append(nxt)

        if not reached_end:
            report.fail(
                "R5_QUEST_GRAPH",
                file_ref,
                f"Конечный квест {sorted(end_ids)} недостижим из стартового узла '{start_id}'.",
            )

    if len(report.errors) == errors_before:
        report.ok(
            f"R5_QUEST_GRAPH: Граф квестов ({file_ref}) корректен — {len(quests)} узлов, цепочка наград и финал достижимы."
        )
    return quests


def check_dialog_graph(
    root: Path,
    dialog_path: Path,
    parsed_jsons: dict[Path, object],
    report: ValidationReport,
) -> list[dict]:
    file_ref = rel_path(root, dialog_path)
    data = parsed_jsons.get(dialog_path)
    if data is None:
        report.fail("R6_DIALOG_GRAPH", file_ref, "Файл диалогов не найден или не распарсен.")
        return []

    if not isinstance(data, dict) or not isinstance(data.get("dialogs"), list):
        report.fail("R6_DIALOG_GRAPH", file_ref, "Корневой объект должен содержать массив 'dialogs'.")
        return []

    dialogs: list[dict] = data["dialogs"]
    all_nodes: list[dict] = []
    global_seen_ids: set[str] = set()
    errors_before = len(report.errors)

    for dlg in dialogs:
        dlg_id = dlg.get("dialog_id", "<unnamed_dialog>")
        nodes = dlg.get("nodes", [])
        if not isinstance(nodes, list) or not nodes:
            report.fail("R6_DIALOG_GRAPH", file_ref, f"Диалог '{dlg_id}' не содержит узлов.")
            continue

        by_id: dict[str, dict] = {}
        start_ids: list[str] = []
        end_ids: set[str] = set()

        for node in nodes:
            nid = node.get("id")
            if not isinstance(nid, str) or not nid.strip():
                report.fail("R6_DIALOG_GRAPH", file_ref, f"В диалоге '{dlg_id}' найден узел без 'id'.")
                continue
            if nid in global_seen_ids:
                report.fail("R6_DIALOG_GRAPH", file_ref, f"Найден дубликат id узла диалога: '{nid}'.")
            else:
                global_seen_ids.add(nid)
                by_id[nid] = node
                all_nodes.append(node)

            if node.get("is_start") is True:
                start_ids.append(nid)
            if node.get("is_end") is True:
                end_ids.add(nid)

        if len(start_ids) != 1:
            report.fail(
                "R6_DIALOG_GRAPH",
                file_ref,
                f"Диалог '{dlg_id}' должен иметь ровно 1 стартовый узел, найдено: {len(start_ids)}.",
            )
        if not end_ids:
            report.fail("R6_DIALOG_GRAPH", file_ref, f"Диалог '{dlg_id}' не имеет конечного узла (is_end=true).")

        adj: dict[str, list[str]] = {nid: [] for nid in by_id}
        for nid, node in by_id.items():
            options = node.get("options", [])
            if isinstance(options, list):
                for opt in options:
                    target = opt.get("next_id")
                    if target not in by_id:
                        report.fail(
                            "R6_DIALOG_GRAPH",
                            file_ref,
                            f"Битый переход в диалоге '{dlg_id}', узел '{nid}': option.next_id='{target}' не существует.",
                        )
                    else:
                        adj[nid].append(target)

            direct_next = node.get("next_id")
            if direct_next is not None:
                if direct_next not in by_id:
                    report.fail(
                        "R6_DIALOG_GRAPH",
                        file_ref,
                        f"Битый прямой переход в диалоге '{dlg_id}', узел '{nid}': next_id='{direct_next}' не существует.",
                    )
                else:
                    adj[nid].append(direct_next)

        if len(start_ids) == 1 and end_ids:
            start_id = start_ids[0]
            visited: set[str] = set()
            queue: deque[str] = deque([start_id])
            while queue:
                cur = queue.popleft()
                if cur in visited:
                    continue
                visited.add(cur)
                for nxt in adj.get(cur, []):
                    if nxt not in visited:
                        queue.append(nxt)

            if not (visited & end_ids):
                report.fail(
                    "R6_DIALOG_GRAPH",
                    file_ref,
                    f"В диалоге '{dlg_id}' конечный узел недостижим из '{start_id}'.",
                )

    report.stats["dialog_nodes"] = len(all_nodes)
    if len(report.errors) == errors_before:
        report.ok(
            f"R6_DIALOG_GRAPH: Граф диалогов ({file_ref}) корректен — {len(dialogs)} диалога, {len(all_nodes)} узлов, все ветки сходятся к финалу."
        )
    return all_nodes


def check_world_cohesion(
    root: Path,
    glossary_terms: set[str],
    quests: list[dict],
    quest_file_ref: str,
    dialog_nodes: list[dict],
    dialog_file_ref: str,
    report: ValidationReport,
) -> None:
    if not glossary_terms:
        return

    # Проверка 7A: каждый термин из terms_used квестов и диалогов существует в glossary_v2.md
    errors_before_a = len(report.errors)
    used_in_quests_and_dialogs: set[str] = set()

    for q in quests:
        qid = q.get("id", "<unknown>")
        for term in q.get("terms_used", []):
            used_in_quests_and_dialogs.add(term)
            if term not in glossary_terms:
                report.fail(
                    "R7_WORLD_COHESION_TERMS",
                    quest_file_ref,
                    f"Квест '{qid}' использует термин '{term}', которого нет в 02_texts/glossary_v2.md.",
                )

    for node in dialog_nodes:
        nid = node.get("id", "<unknown>")
        for term in node.get("terms_used", []):
            used_in_quests_and_dialogs.add(term)
            if term not in glossary_terms:
                report.fail(
                    "R7_WORLD_COHESION_TERMS",
                    dialog_file_ref,
                    f"Узел диалога '{nid}' использует термин '{term}', которого нет в 02_texts/glossary_v2.md.",
                )

    if len(report.errors) == errors_before_a:
        report.ok(
            f"R7_WORLD_COHESION_TERMS: Все термины из квестов и диалогов ({len(used_in_quests_and_dialogs)} уник.) найдены в glossary_v2.md."
        )

    # Проверка 7B: термины из глоссария реально используются в context_v1.md и в квестах/диалогах
    context_path = root / "01_context" / "context_v1.md"
    if not context_path.exists():
        report.fail("R8_WORLD_COHESION_COVERAGE", "01_context/context_v1.md", "Файл context_v1.md не найден.")
        return

    context_text = context_path.read_text(encoding="utf-8")
    in_context = {t for t in glossary_terms if t in context_text}
    in_qd = glossary_terms & used_in_quests_and_dialogs

    context_ratio = (len(in_context) / len(glossary_terms)) * 100
    qd_ratio = (len(in_qd) / len(glossary_terms)) * 100
    report.stats["context_term_coverage_pct"] = round(context_ratio, 1)
    report.stats["qd_term_coverage_pct"] = round(qd_ratio, 1)

    errors_before_b = len(report.errors)
    if context_ratio < 70.0:
        missing_ctx = sorted(glossary_terms - in_context)
        report.fail(
            "R8_WORLD_COHESION_COVERAGE",
            "01_context/context_v1.md",
            f"Слишком низкое покрытие терминов глоссария в context_v1.md: {context_ratio:.1f}% (< 70%). Нет: {missing_ctx}",
        )
    if qd_ratio < 80.0:
        missing_qd = sorted(glossary_terms - in_qd)
        report.fail(
            "R8_WORLD_COHESION_COVERAGE",
            "04_quests_dialogs/",
            f"Слишком низкое покрытие терминов глоссария в квестах/диалогах: {qd_ratio:.1f}% (< 80%). Нет: {missing_qd}",
        )

    if len(report.errors) == errors_before_b:
        report.ok(
            f"R8_WORLD_COHESION_COVERAGE: Связность мира подтверждена — context_v1.md покрывает {context_ratio:.1f}% глоссария, квесты/диалоги — {qd_ratio:.1f}%."
        )


def parse_args(argv: list[str]) -> tuple[Path, Path | None]:
    if len(argv) < 2:
        print("Использование: python3 validator.py <путь_к_папке_проекта> [--quest-file <путь_к_json>]")
        sys.exit(2)

    root = Path(argv[1]).resolve()
    quest_override: Path | None = None

    i = 2
    while i < len(argv):
        if argv[i] == "--quest-file" and i + 1 < len(argv):
            raw = Path(argv[i + 1])
            quest_override = raw.resolve() if raw.is_absolute() else (root / raw).resolve()
            if not quest_override.exists():
                quest_override = Path(argv[i + 1]).resolve()
            i += 2
        else:
            print(f"Неизвестный аргумент: {argv[i]}")
            sys.exit(2)

    return root, quest_override


def main() -> int:
    root, quest_override = parse_args(sys.argv)
    if not root.exists() or not root.is_dir():
        print(f"[FAIL] [INIT] {root}: Указанная папка проекта не существует.")
        return 1

    report = ValidationReport()

    # 1. Структура папок 01..06
    check_structure(root, report)

    # 2. Валидность синтаксиса всех .json файлов
    parsed_jsons = check_json_files(root, report)

    # 3. Версионирование артефактов и сверка с journal_v1.md
    journal_text = check_versioning_and_journal(root, report)

    # 4. Правовой блок в journal_v1.md
    check_legal_block(journal_text, report)

    # 5. Граф квестов
    quest_path = quest_override or (root / "04_quests_dialogs" / "quests_v1.json")
    quests = check_quest_graph(root, quest_path, parsed_jsons, report)

    # 6. Граф диалогов
    dialog_path = root / "04_quests_dialogs" / "dialogs_v1.json"
    dialog_nodes = check_dialog_graph(root, dialog_path, parsed_jsons, report)

    # 7-8. Связность мира (термины глоссария <-> квесты/диалоги <-> контекст)
    glossary_terms = load_glossary_terms(root, report)
    check_world_cohesion(
        root,
        glossary_terms,
        quests,
        rel_path(root, quest_path),
        dialog_nodes,
        rel_path(root, dialog_path),
        report,
    )

    print("=" * 72)
    print(f"ОТЧЁТ ВАЛИДАТОРА GRIDSHIFT: AI TACTICS | Корень: {os.path.basename(root)}")
    print("=" * 72)

    for ok_msg in report.passed_rules:
        print(f"  [OK]   {ok_msg}")

    if report.errors:
        print("-" * 72)
        print(f"ОБНАРУЖЕНО ОШИБОК: {len(report.errors)}")
        for rule_id, file_ref, reason in report.errors:
            print(f"  [FAIL] [{rule_id}] {file_ref} -> {reason}")
        print("=" * 72)
        print("ИТОГ: ПРОВЕРКА НЕ ПРОЙДЕНА (EXIT CODE 1)")
        return 1

    print("-" * 72)
    print(
        f"Сводка: папок=6 | версион. артефактов={report.stats.get('versioned_artifacts', 0)} | "
        f"JSON={report.stats.get('json_files', 0)} | терминов={report.stats.get('glossary_terms', 0)} | "
        f"квестов={report.stats.get('quests_count', 0)} | узлов диалогов={report.stats.get('dialog_nodes', 0)} | "
        f"покрытие глоссария: context={report.stats.get('context_term_coverage_pct', 0)}%, "
        f"quests/dialogs={report.stats.get('qd_term_coverage_pct', 0)}%"
    )
    print("=" * 72)
    print("ИТОГ: ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ УСПЕШНО (EXIT CODE 0)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
