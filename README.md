# Credit Score Coach

A coach for first-time borrowers that turns a credit score from a number into a plan: what is hurting it, what to do first, and whether it is working.

**Live demo:** https://sure-credit-coach.vercel.app/

## The problem

People can see their score but do not know why it is low or what to do about it, and nothing reminds them to act.

**Research note:** I have not yet interviewed users. This is based on secondary research: bank and fintech articles and news coverage of Reddit threads (r/CreditCardsIndia). The recurring confusions this tool targets:

1. "Why is my score low or dropping, even though I paid on time?" (usually utilisation or credit mix, which people don't know to check)
2. First-time borrowers don't know how the factors work or which matters most
3. "What should I do first?" Advice is generic, not ranked
4. People can't tell whether their actions are working, and forget to act

**Next step:** validate these with 5 to 10 real users before adding features.

## What it does

1. **Input:** enter your numbers, or use a sample profile. The form remembers your last entry.
2. **Diagnosis:** five factors (payment history, utilisation, credit age, enquiries, credit mix), each Good, Needs work or Critical, with a reason in plain words.
3. **Action plan:** ranked by weight x severity, with effort and timeline.
4. **Simulator:** see how paying down your card changes utilisation.
5. **Progress:** action checklist, simulated payment reminder, score trend, and a demo funnel view showing each step's count and its percentage of the previous step.

## How it works

`lib/rules.js` is a rules engine in plain JavaScript. I chose rules over machine learning because there is no training data, and a finance product must explain its reasons ("utilisation is 72%, above 30%"). Each rule is checked by tests in `tests/rules.test.js`, including boundary cases (for example, exactly 30% utilisation is treated correctly).

## Limits (please read)

- All data is mock or typed in by the user. No credit bureau data is used.
- Weights and thresholds are simplified assumptions, not the bureau formula.
- The app never predicts or promises a score increase.
- Data is stored in the browser only (localStorage). There are no accounts.
- Funnel counts are events in one browser, not unique users.
- Checklist ticks are self-reported. A real product would verify actions from refreshed bureau data.
- It does not handle wrong or disputed entries on a credit report, a common problem users report. A dispute-helper flow is a next step.
- Problems found in secondary research have not yet been validated with real users.

## Run it

```bash
npm install
npm run dev
node --test tests/rules.test.js
```

## Next steps

- Interview 5 to 10 users to validate the problem
- Bureau data with user consent
- Accounts and a database
- Reminders by SMS or WhatsApp
- Server-side event tracking that counts unique users
- A dispute-helper flow for incorrect report entries
- A model once real data exists

## How I built it (AI use)

I used an AI assistant to build faster. I wrote each file into the project myself, read it, and checked the rules with 5 test profiles including boundary cases. I also tested every screen by hand, including on a phone-width screen.

Along the way I caught two bugs in AI-generated code: a wrong comparison that let exactly 30% utilisation pass as good, and a funnel that showed counts but no percentages. Both are fixed.
