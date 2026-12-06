# Перечень элементов конфигурации (SCI)

Владельцы указаны ролями команды проекта (PO — владелец продукта, SM — Scrum Master, P1 — Frontend, P2 — Backend, P3 — QA/DevOps).

| ID | Элемент конфигурации | Расположение | Владелец | Базис |
|---|---|---|---|---|
| SCI-01 | Анализ предметной области и ТЗ | `docs/reports/PR-01-analysis-and-tz.pdf` | PO | BL-1 |
| SCI-02 | Исходный код подсистемы | `src/` | P2 | BL-2 |
| SCI-03 | Модульные тесты | `tests/` | P3 | BL-2 |
| SCI-04 | Проектные решения и паттерны | `docs/reports/PR-08-design-patterns.pdf` | P2 | BL-2 |
| SCI-05 | Требования к качеству QR-01…QR-08 | `docs/reports/PR-09-quality.pdf` | P3 | BL-2 |
| SCI-06 | Модель угроз и требования безопасности | `docs/reports/PR-10-security.pdf` | P3 | BL-2 |
| SCI-07 | План и отчёт о тестировании | `docs/reports/PR-11-testing.pdf` | P3 | BL-2 |
| SCI-08 | Конфигурация сборки (package.json, package-lock.json) | корень репозитория | P3 | BL-3 |
| SCI-09 | Конвейер CI | `.github/workflows/ci.yml` | P3 | BL-3 |
| SCI-10 | Метрики: утилита CK, отчёт, дашборд | `tools/`, `docs/reports/PR-13-metrics.pdf`, `docs/metrics/` | SM | BL-3 |
| SCI-11 | План проекта (WBS, график, смета) | `docs/reports/PR-14-project-plan.pdf` | PO | BL-3 |
| SCI-12 | Реестр рисков и RMMM | `docs/reports/PR-15-risks.pdf` | SM | BL-3 |
| SCI-13 | README, CHANGELOG, лицензия | корень репозитория | SM | BL-3 |
| SCI-14 | Документы управления конфигурацией и изменениями | `docs/configuration-management/` | SM | BL-3 |

## Базисы

| Базис | Тег | Что зафиксировано |
|---|---|---|
| BL-1 | `baseline-1` (аннотированный) | утверждённые требования и ТЗ |
| BL-2 | `baseline-2` (аннотированный) | проект, прототип, 42 теста |
| BL-3 | `v1.0.0` (аннотированный) | первый выпуск: версия 1.0.0 |

Изменение элемента, вошедшего в базис, допускается только через запрос на изменение (CR), см. `CHANGE-MANAGEMENT.md`.
