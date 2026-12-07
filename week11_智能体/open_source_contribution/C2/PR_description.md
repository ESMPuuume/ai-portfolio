The `stream` parameter descriptions for `load_dotenv()` and `dotenv_values()` currently mention only the case where `dotenv_path` is `None`. Both functions also use the supplied stream when an explicit file path does not exist. This matters for callers that provide a fallback configuration in memory.

Update both docstrings to describe this existing behavior. An existing file still takes precedence, even if it is empty. The change only touches the parameter documentation.

### Verification

- Checked both APIs with a `StringIO` stream and four path cases: an existing file, a missing file, an empty file, and an omitted path. Both APIs used the stream for the missing and omitted paths and preferred the file whenever it existed.
- Ran the relevant upstream tests in `tests/test_main.py` on Windows with Python 3.12.14: 11 passed, 25 skipped (case-sensitive environment variable names), 120 deselected.
- `git diff --check` passed.

AI assistance was used to draft the wording and run the local checks.
