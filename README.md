# Credit Score Coach

A coach for first-time borrowers that turns a credit score from a number into a plan:
what is hurting it, what to do first, and whether it is working.

**Live demo:** https://sure-credit-coach.vercel.app/

## The problem
People can see their score but do not know why it is low or what to do about it, and
nothing reminds them to act. This is a hypothesis, so I asked 3 people with cards or
loans what confuses them:
- "[quote from person 1]"
- "[quote from person 2]"
- "[quote from person 3]"

## What it does
1. **Input:** enter your numbers, or use a sample profile. The form remembers your last entry.
2. **Diagnosis:** five factors (payment history, utilisation, credit age, enquiries, credit
   mix), each Good, Needs work or Critical, with a reason in plain words.
3. **Action plan:** ranked by weight x severity, with effort and timeline.
4. **Simulator:** see how paying down your card changes utilisation.
5. **Progress:** action checklist, simulated payment reminder, score trend, and a demo
   funnel view.

## How it works
`lib/rules.js` is a rules engine in plain JavaScript. I chose rules over machine learning
because there is no training data, and a finance product must explain its reasons
("utilisation is 72%, above 30%"). Each rule is checked by tests in `tests/rules.test.js`.

## Limits (please read)
- All data is mock or typed in by the user. No credit bureau data is used.
- Weights and thresholds are simplified assumptions, not the bureau formula.
- The app never predicts or promises a score increase.
- Data is stored in the browser only (localStorage). There are no accounts.
- Funnel counts are events in one browser, not unique users.
- Checklist ticks are self-reported. A real product would verify actions from refreshed
  bureau data.

## Run it
```bash
npm install
npm run dev
node --test tests/rules.test.js
```

## Next steps
Bureau data with user consent, accounts and a database, reminders by SMS or WhatsApp,
event tracking on a server that counts unique users, and a model once real data exists.

## How I built it (AI use)
I used an AI assistant to build faster. I wrote each file into the project myself, read
it, and checked the rules with 5 test profiles including boundary cases. I also tested
every screen by hand, including on a phone-width screen.