// The signing guides, README.md and SIGNING_RELEASE.md, read as text: where
// they tell a maintainer to put the keystore and its four passwords, and
// the block they give to paste in android/app/build.gradle.
//
// Each test reads the token the guide must give in the place it must stand
// (a command, a properties line, a code block to paste, the sentence that
// leads to it), never a word found anywhere in the file.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const GUIDES = ['README.md', 'SIGNING_RELEASE.md'];

function read(name) {
    return readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
}

// The fenced code blocks of a Markdown text, each with the text that
// leads to it: everything since the previous block closed.
function fencedBlocks(text) {
    const lines = text.split('\n');
    const blocks = [];
    let open = null;
    let leadStart = 0;
    lines.forEach((line, i) => {
        if (!/^\s*```/.test(line)) return;
        if (open === null) {
            open = i;
        } else {
            blocks.push({
                lead: lines.slice(leadStart, open).join('\n'),
                lines: lines.slice(open + 1, i),
            });
            open = null;
            leadStart = i + 1;
        }
    });
    return blocks;
}

// A text that names android/gradle.properties only to say not to use it:
// a negation stands before the path in the same text.
const NEGATED_PATH = /\b(not|never|no|nothing|nor|don't|do not)\b[^.]*android\/gradle\.properties/i;

describe('signing guides', () => {
    // Passwords outside the repository
    // Given README.md and SIGNING_RELEASE.md
    // When I read where the four REVERSESING_ properties go
    // Then both say ~/.gradle/gradle.properties, and neither says to create
    //   or edit android/gradle.properties.
    // Clauses:
    // - in both guides: the loop over the two files, each asserted alone;
    // - the four properties: at least one block setting REVERSESING_
    //   properties must exist in each guide;
    // - go to ~/.gradle/gradle.properties: the text leading to every block
    //   that sets a REVERSESING_ property names it;
    // - not android/gradle.properties: no sentence of that lead-in names
    //   android/gradle.properties, unless a negation stands before it
    //   ("or android/gradle.properties", "Alternatively, put them in
    //   android/gradle.properties" are refused);
    // - neither says to put them there: no line of either guide names
    //   android/gradle.properties with a verb telling to put something
    //   there (add, put, write, copy, create, edit, place, store, set),
    //   unless a negation stands before the path.
    // Cheapest cheat: name ~/.gradle beside android/gradle.properties in
    // one lead-in, or add a second block led by android/gradle.properties:
    // caught by the lead-in check over every block.
    test('both guides put the four properties in ~/.gradle/gradle.properties, never android/gradle.properties', () => {
        for (const name of GUIDES) {
            const text = read(name);
            const blocks = fencedBlocks(text).filter((b) =>
                b.lines.some((l) => /^\s*REVERSESING_\w+\s*=/.test(l)));
            assert.ok(blocks.length > 0, `${name} gives no block of the REVERSESING_ properties`);
            for (const block of blocks) {
                assert.ok(block.lead.includes('~/.gradle/gradle.properties'),
                    `${name} does not say the properties go in ~/.gradle/gradle.properties:\n${block.lead}`);
                const named = block.lead.split(/(?<=[.;!?])\s+|\n/).filter((s) =>
                    s.includes('android/gradle.properties') && !NEGATED_PATH.test(s));
                assert.deepEqual(named, [],
                    `${name} leads a properties block to android/gradle.properties`);
            }
            const told = text.split('\n').filter((l) =>
                l.includes('android/gradle.properties')
                && /\b(add|put|write|copy|create|edit|place|store|set)\b/i.test(l)
                && !NEGATED_PATH.test(l));
            assert.deepEqual(told, [], `${name} tells to put the properties in android/gradle.properties`);
        }
    });

    // Key outside the repository
    // Given the same two guides
    // When I read where the keystore goes
    // Then both give a folder outside the clone,
    //   ~/keystores/reversesing-release.jks, and REVERSESING_STORE_FILE holds
    //   that full path.
    // Clauses:
    // - both guides: loop, each asserted alone;
    // - the keystore is created in ~/keystores/: every keytool -genkeypair
    //   command gives -keystore ~/keystores/reversesing-release.jks;
    // - outside the clone: no line gives a keystore under app/
    //   (android/app/reversesing-release.jks or any app/....jks file) as
    //   where it goes; the .gitignore pattern app/*.jks is no file;
    // - REVERSESING_STORE_FILE holds the full path: every properties line
    //   setting it is absolute (no ~, which Gradle does not expand, no
    //   app/ relative path) and ends in keystores/reversesing-release.jks.
    // Cheapest cheat: change the keytool line and the property only,
    // leaving "Place the keystore at android/app/...": caught by the
    // app/ check.
    test('both guides keep the keystore in ~/keystores and give its full path', () => {
        for (const name of GUIDES) {
            const lines = read(name).split('\n');
            const keytool = lines.filter((l) => l.includes('keytool -genkeypair'));
            assert.ok(keytool.length > 0, `${name} gives no keytool -genkeypair command`);
            for (const l of keytool) {
                assert.ok(l.includes('-keystore ~/keystores/reversesing-release.jks'),
                    `${name} creates the keystore elsewhere: ${l.trim()}`);
            }
            const inClone = lines.filter((l) => /\bapp\/[\w.-]+\.jks\b/.test(l));
            assert.deepEqual(inClone, [], `${name} still puts the keystore inside the clone`);
            const storeFile = lines
                .map((l) => /^\s*REVERSESING_STORE_FILE\s*=\s*(\S+)/.exec(l))
                .filter(Boolean)
                .map((m) => m[1]);
            assert.ok(storeFile.length > 0, `${name} sets no REVERSESING_STORE_FILE`);
            for (const value of storeFile) {
                assert.match(value, /^([A-Za-z]:)?[\\/].*keystores[\\/]reversesing-release\.jks$/,
                    `${name}: REVERSESING_STORE_FILE is not the full path: ${value}`);
            }
        }
    });

    // Guarded block
    // Given step 3 of SIGNING_RELEASE.md
    // When I read the block to paste
    // Then both uses of the properties sit inside
    //   if (project.hasProperty('REVERSESING_STORE_FILE')).
    // Clauses:
    // - first use, signingConfigs.release reading the four properties: each
    //   storeFile/storePassword/keyAlias/keyPassword line must exist and
    //   sit inside the braces of that if;
    // - second use, signingConfig signingConfigs.release in buildTypes:
    //   must exist and sit inside the braces of that if;
    // - the condition is exactly hasProperty('REVERSESING_STORE_FILE').
    // Cheapest cheat: add the if around one use only: the other is caught.
    test('the block to paste reads the properties only inside hasProperty', () => {
        const guard = /if\s*\(\s*project\.hasProperty\(\s*['"]REVERSESING_STORE_FILE['"]\s*\)\s*\)/;
        const uses = {
            storeFile: /storeFile\s+file\(\s*REVERSESING_STORE_FILE\s*\)/,
            storePassword: /storePassword\s+REVERSESING_STORE_PASSWORD/,
            keyAlias: /keyAlias\s+REVERSESING_KEY_ALIAS/,
            keyPassword: /keyPassword\s+REVERSESING_KEY_PASSWORD/,
            signingConfig: /signingConfig\s+signingConfigs\.release/,
        };
        const seen = new Set();
        for (const block of fencedBlocks(read('SIGNING_RELEASE.md'))) {
            const stack = [];
            for (const line of block.lines) {
                for (const [use, pattern] of Object.entries(uses)) {
                    if (!pattern.test(line)) continue;
                    seen.add(use);
                    assert.ok(stack.includes(true),
                        `SIGNING_RELEASE.md uses the properties outside hasProperty: ${line.trim()}`);
                }
                const guarded = guard.test(line);
                for (const ch of line) {
                    if (ch === '{') stack.push(guarded);
                    if (ch === '}') stack.pop();
                }
            }
        }
        assert.deepEqual([...seen].sort(), Object.keys(uses).sort(),
            'SIGNING_RELEASE.md does not give both uses of the properties');
    });

    // No false comfort
    // Given SIGNING_RELEASE.md
    // When I read its notes
    // Then it no longer says that .gitignore ignores android/gradle.properties,
    //   and it says that file is tracked and must hold no secret.
    // Clauses:
    // - no sentence naming android/gradle.properties says it is ignored or
    //   excluded, whatever the verb, unless negated ("not ignored");
    // - one sentence names android/gradle.properties as tracked, with no
    //   negation ("not tracked", "isn't tracked", "untracked" refused);
    // - the same sentence says it holds no secret: "no secret(s)/password",
    //   or "never a/any secret/password".
    // Cheapest cheat: "android/gradle.properties is not tracked, so your
    // passwords are safe there": refused by the negation and no-secret
    // checks.
    test('the notes say android/gradle.properties is tracked, not ignored', () => {
        const sentences = read('SIGNING_RELEASE.md').split(/(?<=[.;!?])\s+|\n/);
        const comfort = sentences.filter((s) =>
            s.includes('android/gradle.properties')
            && /\b(ignor|exclud)\w*/i.test(s)
            && !/\b(not|never|isn't|n't)\s+(\w+\s+)?(ignor|exclud)\w*/i.test(s));
        assert.deepEqual(comfort, [], 'SIGNING_RELEASE.md still says android/gradle.properties is ignored');
        const tracked = sentences.filter((s) =>
            s.includes('android/gradle.properties')
            && /\btracked\b/i.test(s)
            && !/(\bnot|n't|\bnever)\s+(\w+\s+)?tracked\b|\buntracked\b/i.test(s)
            && /\bno\s+(secrets?|passwords?)\b|\bnever\s+(a\s+|any\s+)?(secrets?|passwords?)\b/i.test(s));
        assert.ok(tracked.length > 0,
            'SIGNING_RELEASE.md does not say android/gradle.properties is tracked and holds no secret');
    });

    // Already done it
    // Given a maintainer who followed the old guide
    // When they read the new one
    // Then it tells them to move the four lines out, run
    //   git checkout android/gradle.properties, and change the keystore's
    //   password if the lines were ever pushed.
    // Clauses:
    // - run git checkout android/gradle.properties: that command stands in
    //   SIGNING_RELEASE.md;
    // - move the four lines out: the same section names
    //   ~/.gradle/gradle.properties, where the lines go;
    // - change the password: the command the issue decided,
    //   keytool -storepasswd -keystore ~/keystores/reversesing-release.jks,
    //   stands in the same section as the checkout;
    // - if ever pushed: the same section ties it to a push (push/pushed).
    // Cheapest cheat: give one command only, or never say where the lines
    // go or when to change the password: each is caught.
    test('the guide tells who followed the old one how to undo it', () => {
        const sections = read('SIGNING_RELEASE.md').split(/\n(?=#{1,6}\s)/);
        const section = sections.find((s) => s.includes('git checkout android/gradle.properties'));
        assert.ok(section, 'SIGNING_RELEASE.md does not give git checkout android/gradle.properties');
        assert.ok(section.includes('~/.gradle/gradle.properties'),
            'SIGNING_RELEASE.md does not say, beside the checkout, to move the lines to ~/.gradle/gradle.properties');
        assert.ok(section.includes('keytool -storepasswd -keystore ~/keystores/reversesing-release.jks'),
            'SIGNING_RELEASE.md does not give, beside the checkout, the command to change the password');
        assert.match(section, /\bpush(ed)?\b/i,
            'SIGNING_RELEASE.md does not tie the password change to the lines having been pushed');
    });

    // CI
    // Given the guides
    // When I look for a way without a file
    // Then they name the variables ORG_GRADLE_PROJECT_REVERSESING_STORE_FILE
    //   and the three others.
    // Clauses:
    // - ORG_GRADLE_PROJECT_REVERSESING_STORE_FILE named in full;
    // - the three others, _STORE_PASSWORD, _KEY_ALIAS, _KEY_PASSWORD, each
    //   named after that prefix, in full or shortened as …_ or ..._.
    // Checked in SIGNING_RELEASE.md, the guide the README sends to.
    // Cheapest cheat: name STORE_FILE only: the others are caught.
    test('the guide names the four ORG_GRADLE_PROJECT_ variables for CI', () => {
        const text = read('SIGNING_RELEASE.md');
        assert.ok(text.includes('ORG_GRADLE_PROJECT_REVERSESING_STORE_FILE'),
            'SIGNING_RELEASE.md does not name ORG_GRADLE_PROJECT_REVERSESING_STORE_FILE');
        for (const rest of ['STORE_PASSWORD', 'KEY_ALIAS', 'KEY_PASSWORD']) {
            assert.match(text, new RegExp(`(ORG_GRADLE_PROJECT_REVERSESING|…|\\.\\.\\.)_${rest}\\b`),
                `SIGNING_RELEASE.md does not name ORG_GRADLE_PROJECT_REVERSESING_${rest}`);
        }
    });
});
