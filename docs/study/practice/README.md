# Practice scenes

On Dec 22, 2026, two writers wrote the same topics from the study, five at a time. Soup edited the better versions, and the edits went back into the study. There were four batches, and they're finished.

| File | What it is |
|---|---|
| `../corpus/later_edits/9_dec22_practice_scenes.md` | Every change Soup made, before and after |
| `collection.md`, `collection_dark.md`, `collection_love.md` | The finished scenes. Give these to a writer with the study. |
| `held_out.md` | Three scenes kept back for testing. Don't show these to a writer or quote them in the study. |
| `facts.md` | The format, the limits and the facts a writer needs |
| `score.py` | Counts how much Soup changed |

## Results

| Batch | Lines changed | Words cut | Words added |
|---|---|---|---|
| 1 | 12 of 115 (10%) | 2.7% | 3.5% |
| 2 | 19 of 111 (17%), and one topic thrown out | 5.7% | 3.3% |
| 3, dark | 4 of 166 (2%) | 1.2% | 0.1% |
| 4, love | 11 of 199 (6%) | 1.8% | 1.4% |

Only the scenes Soup edited are counted, so a scene picked at random would do worse.

## Running another batch

1. Pick five topics, and give each writer a different angle on each one. With the same angle they come up with the same idea. If Lüft is in a topic, it shouldn't be about one of her problems more than once in a batch.
2. Give each writer their own folder with the study, the collections, `facts.md` and the topics. They shouldn't open the game's scenes, because most of that text is Claude's.
3. Check every scene against the game, including anything the writer says they made up.
4. Save them in `batch5/` as `1_topic_A.txt` and `1_topic_B.txt`, with an untouched copy of each in `batch5/originals/`.
5. Soup edits the better one of each. `+` marks a good line, `x` at the top throws a scene out, and `//` starts a note.
6. Run `python3 docs/study/practice/score.py batch5`, then update the study.
