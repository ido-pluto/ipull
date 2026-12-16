import {describe, expect, test} from "vitest";
import {parseContentDisposition} from "../src/download/download-engine/streams/download-engine-fetch-stream/utils/content-disposition.js";

describe("Content-Disposition filenames", () => {
    test("preserves spaces and semicolons in a quoted filename", () => {
        expect(parseContentDisposition('attachment; filename="my report; final.txt"'))
            .toBe("my report; final.txt");
    });

    test("prefers a UTF-8 filename over the plain fallback", () => {
        expect(parseContentDisposition("attachment; filename=cafe.txt; filename*=UTF-8''caf%C3%A9.txt"))
            .toBe("café.txt");
    });

    test("ignores parameter-like text inside a quoted filename", () => {
        expect(parseContentDisposition('attachment; filename="one; filename=two.txt"'))
            .toBe("one; filename=two.txt");
    });

    test("rejects duplicate parameters regardless of case", () => {
        expect(parseContentDisposition("attachment; filename=a; Filename=b"))
            .toBeUndefined();
    });

    test.each([
        undefined,
        null,
        "",
        "inline",
        "attachment; filename=",
        "attachment; filename=a; filename=b",
        "attachment; broken; filename=x",
        "; filename=test.txt",
        'attachment; filename="test.txt" ignored'
    ])(
        "ignores a missing or invalid filename in %s",
        (header) => {
            expect(parseContentDisposition(header))
                .toBeUndefined();
        }
    );
});
