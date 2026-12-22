"""build.py dev|final RUNDIR : writer task files (edit + scenes), no answers in them"""
import sys; sys.path.insert(0,'/tmp/claude-1000/s/201438536793/scratchpad/tools')
from common import *
import json
which,run=sys.argv[1],sys.argv[2]; d=json.load(open(f'{SP}/holdout/{which}.json')); os.makedirs(run,exist_ok=True)
clean=lambda t: re.sub(r'\s*⟨[^⟩]*⟩','',t).strip()
CAST="""Who's who: the player is Eureka Lüft (a German runner with painful hearing, 'player' in dialogue) unless an item says the player is König. Zugzwang König is her older sister. Agnes Khan is Lüft's roommate, a zealot and possible girlfriend. Black Caviar is König's shy Australian roommate. Man O' War is the popular American. Agnes Flight is an inventor; Agnes Flora, her sister, gardens. Moka Linder is a German trainer. Parcae is an AI who sends mail. Venus Paques is a French rival. Hisame is the trainer. The story is set at a Tokyo racing academy and in Bavaria, 2002 on."""
o=["# Edit task","",CAST,"","Each item is text from the game, with the scene or screen it comes from. `name: line` is dialogue, `~` is a side note, MAIL and INVITE are phone messages and invitations, ' / ' separates mails sent one after another, DESC/LINE/NAME/SUB/CHOICE are labels to keep. Everything else is narration.",""]
for e in d['edits']:
    ctx=e['sec']+(' (König is the player here; this mail is sent to her)' if e['file'].startswith('6') else '')
    o+=[f"## {e['id']} [{ctx}]",clean(e['minus']),""]
open(run+'/edit_task.md','w').write('\n'.join(o)); print(len(d['edits']),'edits')
