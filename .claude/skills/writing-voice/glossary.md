# Glossary — one term per concept

Load this file for every piece. A reader who meets two words for one idea thinks they are two ideas. So each general concept has one approved term, and every piece uses it with the same spelling and capitals.

## How to use the table

- **Use** the word in the first column. Do not use the words in the second column for the same idea.
- **Define the term at its first use in each piece.** The short definition fits inside brackets: "A **parameter** (a name in a function's definition that receives a value) …". Bold the term at that first use only.
- **Code format only for literal identifiers.** Write "an object" for the concept and `Object` for a class with that name.
- **Spell out each acronym at its first use** in each piece.
- These terms are language-neutral. **Course-specific terms live in the course file**, in the `## Terms` section of `courses/<course>.md`. A course term adds to this list; it may also say which of two general terms its language uses (for example, "method" or "function").
- If a piece needs a general term that is not here, add a row in the same pass, so the next piece uses the same word.

## Terms

| Use | Not | Short definition |
|---|---|---|
| function | procedure, routine, subroutine | a named block of code that does one task when you call it |
| method | member function, function (for this idea) | a function that belongs to a class or an object |
| call | invoke, fire, trigger | to make a function or method run |
| parameter | argument (in a definition), formal parameter | a name in a function's definition that receives a value |
| argument | parameter (at a call), actual parameter | a value that you pass to a function when you call it |
| return value | result, output (for this idea) | the value that a function sends back to the code that called it |
| value | datum, data (for one item) | a single piece of data, such as a number or a piece of text |
| variable | identifier (for the storage), container, slot | a name that holds a value |
| type | data type, kind | the kind of value that a variable can hold, such as a whole number or text |
| object | entity, thing, item | a value that holds data and methods |
| class | blueprint, template | a description of what data and methods its objects have |
| field | attribute, property, member variable | a variable that belongs to an object |
| reference | pointer, address, link | a value that points to an object instead of holding the object itself |
| string | text (as a type name), char string | a value that holds a sequence of characters |
| boolean | flag, truth value | a value that is either true or false |
| expression | formula | a piece of code that produces a value |
| statement | command, instruction | one complete step in a program |
| condition | predicate, test | an expression that is true or false and decides what runs next |
| loop | iteration (for the code), cycle | code that runs the same steps again while a condition is true |
| source code | code file (for the text), script | the text of a program, as you write it |
| source file | code file, module (for the file) | a file that holds source code |
| compile | build (for this step), translate | to check source code and turn it into a form that the computer can run |
| run | execute, launch, fire up | to start a program and let it do its work |
| output | printout, result (for printed text), log | the text that a program prints |
| print | output (as a verb), write to the console, echo | to show text as the program runs |
| input | data in, user data | the data that a program reads |
| error | fault, failure (for this idea) | a problem that stops code from compiling or running |
| exception | crash, error (for this object) | an object that describes an error while the program runs; code can catch it and react |
| bug | defect, issue, glitch | a mistake in the code that makes the program do the wrong thing |
| library | package, framework (unless the course file says so) | code that other people wrote and that your program uses |
