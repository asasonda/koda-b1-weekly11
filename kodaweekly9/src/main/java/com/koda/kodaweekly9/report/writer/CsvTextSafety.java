package com.koda.kodaweekly9.report.writer;

public final class CsvTextSafety {
    private CsvTextSafety() {
    }

    public static String sanitize(String value) {
        if (value == null || value.isEmpty()) {
            return "";
        }

        int initial = value.codePointAt(0);

        if (initial == '\f' || initial == '\r' || initial == '\n') {
            return "[Text dibatasi]";
        }

        int first = value.codePoints()
                .dropWhile(character ->
                        Character.isWhitespace(character)
                        || Character.isSpaceChar(character)
                        || Character.isISOControl(character)
                        || Character.getType(character) == Character.FORMAT)
                .findFirst()
                .orElse(-1);

        if (first == '=' || first == '+' || first == '-' || first == '@') {
            return "[Text dibatasi]";
        }

        return value;
    }
}
