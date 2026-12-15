import assert from 'node:assert/strict'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
execFileSync(process.execPath,['tests/proofs.mjs','journey'],{stdio:'inherit'})
const route=JSON.parse(fs.readFileSync('screenshots/gates/journey/route.json'))
const end=route.find(s=>s.value==='ending')
assert.equal(end.held,30)
assert.equal(end.day,31)
assert.equal(end.outcome,'No shared route held. One light stayed on.')
assert.equal(route.filter(r=>r.screen==='summary').length,29)
assert.equal(route.at(-1).screen,'opening')
assert.equal(route.at(-1).day,1)
for(const beat of ['opening','intro-3','intro-8','intro-20','intro-30','discovery','repair','fight','sleep','calm','last-night','ending'])assert(route.some(p=>p.value===beat&&p.frameMs>=0))
console.log('30 consecutive watches, 29 dawn summaries, ending and clean second run')
