def latex_escape(value):
    if value is None:
        return ""
    replacements = {
        "\\": r"\textbackslash{}",
        "&": r"\&", "%": r"\%", "$": r"\$",
        "#": r"\#", "_": r"\_", "{": r"\{",
        "}": r"\}", "~": r"\textasciitilde{}",
        "^": r"\textasciicircum{}",
    }
    return "".join(replacements.get(char, char) for char in str(value))


def safe_url(value):
    value = (value or "").strip()
    return value if value.startswith(("https://", "http://")) else ""
