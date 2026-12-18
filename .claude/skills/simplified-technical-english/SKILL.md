---
name: simplified-technical-english
description: Use when you write or review a document that must follow ASD-STE100 Simplified Technical English, such as the feature notes of the architect agent. Covers the rules for words, nouns, verbs, sentences, instructions, descriptions and punctuation, the items that STE does not change, and the checks that a reviewer does.
---

# Simplified Technical English

ASD-STE100 Simplified Technical English (STE) is a controlled form of English
for technical documents. This skill gives the STE writing rules from Issue 9
(2025) in its own words. The numbers in parentheses are the rule numbers in the
standard, so a review finding can cite the rule.

STE also has a dictionary of approved words. ASD controls the copyright of the
dictionary, so the dictionary is not in this skill. A review checks the rules
and the common word errors in this skill. A review does not check each word
against the dictionary.

## Words

- Use one word for one meaning, and one meaning for one word. (1.3, 9.2)
- Use the same name for the same item in the full document. Do not change to a
  synonym. (1.11, 9.4)
- You can use technical nouns: code names, file paths, product names, screen
  names, exchange terms and computer terms. (1.5)
- You can use technical verbs for computer processes, for example compile,
  deploy, render, sign, encrypt and hash. (1.12)
- Do not use a technical noun as a verb, or a technical verb as a noun. (1.7,
  1.13)
- Do not use slang or jargon. (1.10)
- Do not use phrasal verbs, for example "set up", "carry out" or "look into".
  Use one verb, for example "install", "do" or "examine". (9.3)
- Use American spelling. Quoted text, screen text and code names keep their
  spelling. (1.14)
- Do not use Latin abbreviations. Write "for example", "that is" and "and
  other items". (GR-6)

These words are common errors. Use the STE word in the second column.

| Do not write | Write |
| --- | --- |
| acceptable | permitted |
| able, ability | can |
| avoid | prevent |
| ensure | make sure |
| however | but |
| main | primary |
| maintain | keep |
| may | can |
| perform | do |
| shall, should | must |
| using | use, with |

## Nouns

- Put a maximum of three words in a noun cluster. When a technical name has
  more than three words, write the full name one time, then use a short name.
  (2.1, 2.2)
- Put an article (a, an, the) or "this" or "these" before a noun where English
  needs one. (4.5)

## Verbs

- Use only these verb forms: the infinitive, the imperative, the simple
  present, the simple past and the simple future. (3.2)
- Use the past participle only as an adjective, for example "the signed
  message". Do not write "has been fixed" or "is running". (3.3, 3.4)
- Use the "-ing" form only in a technical noun, for example "signing key".
  (3.5)
- Use the active voice. In a description, you can use the passive voice only
  when you do not know who or what does the action. (3.6)
- Use a verb for an action. Write "the handler validates the address", not
  "the handler does validation of the address". (3.7)

## Sentences

- Do not remove words to make a sentence shorter. Do not use contractions:
  write "do not" and "is not", not "don't" and "isn't". (4.2)
- Use a vertical list for complex information. (4.3)
- Use "that" to start a subordinate clause: "the test shows that the key
  changes". (GR-1)
- When a pronoun can refer to more than one item, use the noun. Make sure that
  "this" refers to one item only. (GR-3, GR-4)
- Use words that do not show gender. (GR-7)

## Instructions

An instruction tells the reader to do an action.

- Write a maximum of 20 words in a sentence. (5.1)
- Write one instruction in a sentence. Two instructions can be in one sentence
  only when the two actions occur at the same time. (5.2)
- Use the imperative: "Run the test", not "You should run the test". (5.3)
- When the instruction has a condition, write the condition first, then a
  comma, then the instruction: "If the test fails, read the log." (5.4)
- A note gives information only. A note cannot give an instruction. A note can
  have a maximum of 25 words. (5.5)

## Descriptions

A description tells the reader about an item or an action.

- Write a maximum of 25 words in a sentence. (6.3)
- Write about one topic in a sentence. (6.1)
- Write about one topic in a paragraph. (6.4, 6.5)
- Write a maximum of six sentences in a paragraph. (6.6)

## Cautions

- When an action can cause a loss of data, start with "CAUTION:",
  then the instruction, then the risk. (7.1, 7.2, 7.3)

## Punctuation and word count

- Do not use semicolons. (8.1)
- When you count words, count each of these items as one word: a code name, a
  file path, a number with its unit, an abbreviation, quoted text, a heading
  and a proper name. (8.6)
- Text in parentheses counts as one word. A word with a hyphen counts as one
  word. (8.5, 8.7)
- In a vertical list, a colon ends a sentence for the word count. (8.4)

## Items that STE does not change

Code names, file paths, commands, error messages and screen text stay exactly
as they are. Put code in backticks and screen text in quotes.

## Review

Check each sentence for these items:

1. The word count: 20 words for an instruction, 25 words for a description.
2. The verb forms and the voice.
3. Contractions, missing articles and semicolons.
4. Noun clusters of more than three words.
5. The words in the common-errors table, phrasal verbs and Latin
   abbreviations.
6. A synonym for a name that the document used before.
7. A pronoun that can refer to more than one item.

Check each paragraph for one topic and a maximum of six sentences.

For each error, give the line, the rule number and the sentence written again
in STE. When one rule has many errors, give one finding with the list of
lines.
