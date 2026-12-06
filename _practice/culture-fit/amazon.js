/* Amazon behavioral screening practice test: question bank and answer key.
   Covers all 16 Amazon Leadership Principles (3 work-style statements, 1 most/least block
   and 1 scenario each). Original wording, modelled on the published principles.
   Edit this file to change questions or keyed answers; the page and ANSWER-KEY-AMAZON.md read from it.
   Keep it valid JSON between "window.CF = " and the final ";" (double quotes, no trailing commas),
   because the answer-key generator (key.js) parses it. */
window.CF = {
  "title": "Amazon behavioral screening practice test",
  "company": "Amazon",
  "values": "Amazon’s Leadership Principles",
  "profile": "Your Leadership Principles profile",
  "minutes": 70,
  "mins": {
    "likert": "~20 min",
    "forced": "~15 min",
    "sjt": "~35 min"
  },
  "traits": {
    "CO": "Customer Obsession",
    "OW": "Ownership",
    "IS": "Invent and Simplify",
    "AR": "Are Right, A Lot",
    "LC": "Learn and Be Curious",
    "HD": "Hire and Develop the Best",
    "HS": "Insist on the Highest Standards",
    "TB": "Think Big",
    "BA": "Bias for Action",
    "FR": "Frugality",
    "ET": "Earn Trust",
    "DD": "Dive Deep",
    "BB": "Have Backbone; Disagree and Commit",
    "DR": "Deliver Results",
    "EB": "Strive to be Earth’s Best Employer",
    "SR": "Success and Scale Bring Broad Responsibility"
  },
  "likert": {
    "title": "Work style",
    "intro": "Rate how much each statement describes how you work. Answer for how you actually work today, not how you think you should. Amazon’s own advice for its work style assessment is not to overthink any one question. Some statements come back in different words; that is deliberate.",
    "scale": [
      "Strongly disagree",
      "Disagree",
      "Neutral",
      "Agree",
      "Strongly agree"
    ],
    "perPage": 6,
    "items": [
      {
        "id": "co1",
        "t": "CO",
        "text": "Before I build something, I find out who will use it and what problem it solves for them."
      },
      {
        "id": "hd1",
        "t": "HD",
        "text": "I put real effort into coaching teammates, even when doing the work myself would be quicker."
      },
      {
        "id": "et1",
        "t": "ET",
        "text": "I admit my mistakes openly, even when it’s embarrassing."
      },
      {
        "id": "sr1",
        "t": "SR",
        "text": "I think about how my work could affect people beyond our customers, such as communities, privacy or the environment."
      },
      {
        "id": "lc1",
        "t": "LC",
        "text": "I regularly learn things outside my immediate job, just because they interest me."
      },
      {
        "id": "fr1",
        "t": "FR",
        "text": "I try to get more done with what I have before asking for more people or budget."
      },
      {
        "id": "eb1",
        "t": "EB",
        "text": "I care about making my team a place where people can grow and do their best work."
      },
      {
        "id": "ar1",
        "t": "AR",
        "text": "Before I commit to a decision, I look for views that could prove me wrong."
      },
      {
        "id": "ba1",
        "t": "BA",
        "text": "When a decision is easy to undo, I make it quickly instead of waiting for more analysis."
      },
      {
        "id": "dr1",
        "t": "DR",
        "text": "When I hit a setback, I find another way to deliver instead of lowering the goal."
      },
      {
        "id": "is1",
        "t": "IS",
        "text": "I look for ways to make a process simpler, not just faster."
      },
      {
        "id": "sd1",
        "t": "SD",
        "text": "I have never made a decision I later regretted."
      },
      {
        "id": "tb1",
        "t": "TB",
        "text": "I like setting goals that seem out of reach and then working out how to get there."
      },
      {
        "id": "bb1",
        "t": "BB",
        "text": "I respectfully challenge decisions I disagree with, even when the other person is senior."
      },
      {
        "id": "ow1",
        "t": "OW",
        "text": "If I see a problem that hurts the company, I act on it even when it’s outside my team’s area."
      },
      {
        "id": "hs1",
        "t": "HS",
        "text": "I hold my work to a higher bar than others expect, even when it takes longer."
      },
      {
        "id": "dd1",
        "t": "DD",
        "text": "When a number looks wrong, I check the underlying data myself instead of trusting the summary."
      },
      {
        "id": "ar2",
        "t": "AR",
        "text": "When one of my calls turns out wrong, I work out why so my judgment gets better."
      },
      {
        "id": "ba2",
        "t": "BA",
        "text": "I’m comfortable acting on my own judgment when waiting would cost customers."
      },
      {
        "id": "dr2",
        "t": "DR",
        "text": "I focus on the few things that matter most and deliver them on time and at the right quality."
      },
      {
        "id": "is2",
        "t": "IS",
        "text": "I’m comfortable trying an approach that others may misunderstand at first."
      },
      {
        "id": "tb2",
        "t": "TB",
        "text": "I describe my ideas in terms of where they could take the business in a few years, not just the next release."
      },
      {
        "id": "bb2",
        "t": "BB",
        "text": "Once a decision is made, I commit to it fully, even if I argued against it."
      },
      {
        "id": "ow2",
        "t": "OW",
        "text": "I make decisions with the long term in mind, even when a shortcut would make this quarter look better."
      },
      {
        "id": "sd2",
        "t": "SD",
        "text": "I have never disagreed with a manager."
      },
      {
        "id": "hs2",
        "t": "HS",
        "text": "When I find a defect, I fix the root cause so it doesn’t come back."
      },
      {
        "id": "dd2",
        "t": "DD",
        "text": "I stay close enough to the details of my work to notice when something is off."
      },
      {
        "id": "co2",
        "t": "CO",
        "text": "I read customer feedback, support tickets or usage data regularly, even when nobody asks me to."
      },
      {
        "id": "hd2",
        "t": "HD",
        "text": "When hiring, I’d rather keep looking than accept a candidate who wouldn’t raise the team’s bar."
      },
      {
        "id": "et2",
        "t": "ET",
        "text": "I listen closely and treat people with respect, even when I strongly disagree with them."
      },
      {
        "id": "sr2",
        "t": "SR",
        "text": "The bigger a system’s reach, the more careful I am about its side effects."
      },
      {
        "id": "lc2",
        "t": "LC",
        "text": "When I don’t understand how something works, I dig in until I do."
      },
      {
        "id": "fr2",
        "t": "FR",
        "text": "Tight constraints often push me to find a smarter solution."
      },
      {
        "id": "eb2",
        "t": "EB",
        "text": "I notice when a teammate is overloaded or struggling, and I do something about it."
      },
      {
        "id": "hs3",
        "t": "HS",
        "r": true,
        "text": "Known problems can stay in place if nobody has complained yet."
      },
      {
        "id": "dd3",
        "t": "DD",
        "r": true,
        "text": "Leaders should stay at a high level and leave the details to their teams."
      },
      {
        "id": "co3",
        "t": "CO",
        "r": true,
        "text": "If a feature meets the spec and ships on time, I consider the job done, whether or not customers use it."
      },
      {
        "id": "sd3",
        "t": "SD",
        "text": "Every project I have worked on has met its goals."
      },
      {
        "id": "hd3",
        "t": "HD",
        "r": true,
        "text": "Developing other people is mainly my manager’s job, not mine."
      },
      {
        "id": "et3",
        "t": "ET",
        "r": true,
        "text": "When my project misses a target, I focus on explaining what other teams did wrong."
      },
      {
        "id": "sr3",
        "t": "SR",
        "r": true,
        "text": "Side effects of a launch are someone else’s problem as long as the metrics look good."
      },
      {
        "id": "lc3",
        "t": "LC",
        "r": true,
        "text": "I stick to what I already know well; learning new areas mostly distracts from delivering."
      },
      {
        "id": "fr3",
        "t": "FR",
        "r": true,
        "text": "The best way to speed up a hard project is usually to add more people."
      },
      {
        "id": "eb3",
        "t": "EB",
        "r": true,
        "text": "How people feel about their work isn’t my concern, as long as the work gets done."
      },
      {
        "id": "ar3",
        "t": "AR",
        "r": true,
        "text": "Once I’ve made up my mind, I don’t spend time on arguments against it."
      },
      {
        "id": "ba3",
        "t": "BA",
        "r": true,
        "text": "I prefer not to start until every risk has been worked out and everyone has agreed."
      },
      {
        "id": "dr3",
        "t": "DR",
        "r": true,
        "text": "If a deadline slips because of things outside my control, there isn’t much I can do about it."
      },
      {
        "id": "is3",
        "t": "IS",
        "r": true,
        "text": "If something has always been done a certain way, there’s usually a good reason not to change it."
      },
      {
        "id": "tb3",
        "t": "TB",
        "r": true,
        "text": "Small, safe improvements are almost always better than bold bets."
      },
      {
        "id": "bb3",
        "t": "BB",
        "r": true,
        "text": "I go along with senior people’s decisions to keep the peace, even when my data says otherwise."
      },
      {
        "id": "sd4",
        "t": "SD",
        "text": "I have never been frustrated by a customer or a colleague."
      },
      {
        "id": "ow3",
        "t": "OW",
        "r": true,
        "text": "Once my part is handed off, what happens to it next isn’t really my concern."
      }
    ],
    "pairs": [
      [
        "ow1",
        "ow3"
      ],
      [
        "ar1",
        "ar3"
      ],
      [
        "hd1",
        "hd3"
      ],
      [
        "hs2",
        "hs3"
      ],
      [
        "ba1",
        "ba3"
      ],
      [
        "et1",
        "et3"
      ],
      [
        "dd2",
        "dd3"
      ],
      [
        "bb1",
        "bb3"
      ]
    ]
  },
  "forced": {
    "title": "Most and least like me",
    "intro": "Each block has four statements. Pick the one that is MOST like you and the one that is LEAST like you. Several will sound good; you are showing what you prioritize when you can’t have everything.",
    "items": [
      {
        "id": "f1",
        "t": "CO",
        "options": [
          {
            "text": "I start from what the customer needs and work backwards to the solution.",
            "r": 4
          },
          {
            "text": "I move quickly once the direction is clear.",
            "r": 3
          },
          {
            "text": "I make sure my own team’s goals are met before taking on outside requests.",
            "r": 2
          },
          {
            "text": "I build what’s technically most interesting and find users for it later.",
            "r": 1
          }
        ],
        "note": "Customer Obsession is the first principle, and working backwards from the customer is how Amazon applies it (teams often write the press release and FAQ before any code). Building what’s interesting first, then looking for users, is the opposite."
      },
      {
        "id": "f2",
        "t": "OW",
        "options": [
          {
            "text": "I act on behalf of the whole company, not just my team.",
            "r": 4
          },
          {
            "text": "I deliver my own work reliably and on time.",
            "r": 3
          },
          {
            "text": "I make sure people know what my team has achieved.",
            "r": 2
          },
          {
            "text": "I stay focused on my own area and let other teams handle theirs.",
            "r": 1
          }
        ],
        "note": "Ownership means never saying “that’s not my job”. Reliable delivery is good, but the test looks for people who act beyond their own area."
      },
      {
        "id": "f3",
        "t": "IS",
        "options": [
          {
            "text": "I look for a simpler way to solve the problem, even if it means rethinking the process.",
            "r": 4
          },
          {
            "text": "I improve existing tools step by step.",
            "r": 3
          },
          {
            "text": "I follow proven processes carefully.",
            "r": 2
          },
          {
            "text": "I wait for others to try a new approach before I adopt it.",
            "r": 1
          }
        ],
        "note": "Invent and Simplify rewards rethinking and simplifying. Careful process is safe but not what this principle is about, and waiting for others to go first is the weakest fit."
      },
      {
        "id": "f4",
        "t": "AR",
        "options": [
          {
            "text": "I look for views that challenge mine before I make a call.",
            "r": 4
          },
          {
            "text": "I trust instincts built on years of experience.",
            "r": 3
          },
          {
            "text": "I go with what the most senior person in the room thinks.",
            "r": 2
          },
          {
            "text": "I avoid making a call until the answer is certain.",
            "r": 1
          }
        ],
        "note": "Are Right, A Lot is good judgment plus actively seeking different perspectives and trying to disprove your own beliefs. Instinct alone is weaker, deferring to rank isn’t judgment, and waiting for certainty clashes with Bias for Action."
      },
      {
        "id": "f5",
        "t": "LC",
        "options": [
          {
            "text": "I keep learning new things and exploring new ideas.",
            "r": 4
          },
          {
            "text": "I go very deep in my own specialty.",
            "r": 3
          },
          {
            "text": "I learn new things when my job requires it.",
            "r": 2
          },
          {
            "text": "I prefer tasks I already know how to do well.",
            "r": 1
          }
        ],
        "note": "Learn and Be Curious: never done learning, always looking to improve. Depth in your specialty is valuable, so it is second; learning only when forced, or avoiding the unfamiliar, fits least."
      },
      {
        "id": "f6",
        "t": "HD",
        "options": [
          {
            "text": "I help the people around me grow, and I take mentoring seriously.",
            "r": 4
          },
          {
            "text": "I give honest feedback on how teammates are doing.",
            "r": 3
          },
          {
            "text": "I set a good example through my own work and let others learn from it.",
            "r": 2
          },
          {
            "text": "I keep the hardest, most visible work for myself.",
            "r": 1
          }
        ],
        "note": "Hire and Develop the Best asks you to raise the bar and actively develop others. Leading by example is passive, and hoarding the visible work blocks other people’s growth."
      },
      {
        "id": "f7",
        "t": "HS",
        "options": [
          {
            "text": "I keep raising the bar, even when the work is already good enough for most people.",
            "r": 4
          },
          {
            "text": "I make sure work is reviewed before it goes out.",
            "r": 3
          },
          {
            "text": "I accept “good enough” when the deadline is close.",
            "r": 2
          },
          {
            "text": "I leave small known defects if nobody has complained.",
            "r": 1
          }
        ],
        "note": "Insist on the Highest Standards: keep raising the bar, and fix problems so they stay fixed. Leaving known defects in place is the clearest miss."
      },
      {
        "id": "f8",
        "t": "TB",
        "options": [
          {
            "text": "I set bold goals and explain a clear direction that inspires others.",
            "r": 4
          },
          {
            "text": "I make steady progress on well-defined goals.",
            "r": 3
          },
          {
            "text": "I keep plans modest so we’re sure to hit them.",
            "r": 2
          },
          {
            "text": "I avoid ideas that could fail publicly.",
            "r": 1
          }
        ],
        "note": "Think Big: thinking small is a self-fulfilling prophecy. Steady progress is fine; sandbagging plans and avoiding visible risk are what this principle pushes against."
      },
      {
        "id": "f9",
        "t": "BA",
        "options": [
          {
            "text": "When a decision can be undone, I make it quickly and adjust as I learn.",
            "r": 4
          },
          {
            "text": "I gather enough data to be confident, then act.",
            "r": 3
          },
          {
            "text": "I get agreement from everyone involved before I move.",
            "r": 2
          },
          {
            "text": "I wait until every risk has been studied.",
            "r": 1
          }
        ],
        "note": "Bias for Action: speed matters and many decisions can be reversed (Amazon calls them two-way doors). Gathering data first is right for decisions that can’t be undone, so it is second; waiting for full agreement or zero risk fits least."
      },
      {
        "id": "f10",
        "t": "FR",
        "options": [
          {
            "text": "I find ways to do more with what I already have.",
            "r": 4
          },
          {
            "text": "I ask for resources only when I can show the return.",
            "r": 3
          },
          {
            "text": "I build in extra budget and headcount as a safety margin.",
            "r": 2
          },
          {
            "text": "I believe bigger teams deliver bigger results.",
            "r": 1
          }
        ],
        "note": "Frugality: constraints breed resourcefulness and invention, and a bigger team or budget earns no credit by itself. Asking with a clear return is reasonable; padding and empire building are not."
      },
      {
        "id": "f11",
        "t": "ET",
        "options": [
          {
            "text": "I’m open about my own mistakes and what I learned from them.",
            "r": 4
          },
          {
            "text": "I listen carefully and treat everyone with respect.",
            "r": 3
          },
          {
            "text": "I keep things positive and avoid raising awkward problems.",
            "r": 2
          },
          {
            "text": "I present my work in the best possible light.",
            "r": 1
          }
        ],
        "note": "Earn Trust asks leaders to be openly self-critical, even when it’s awkward. Respectful listening is part of it, so it’s second; smoothing over problems or polishing your image works against trust."
      },
      {
        "id": "f12",
        "t": "DD",
        "options": [
          {
            "text": "I check the details myself when something doesn’t add up.",
            "r": 4
          },
          {
            "text": "I ask the right people for a clear summary.",
            "r": 3
          },
          {
            "text": "I trust my team’s reports and focus on the big picture.",
            "r": 2
          },
          {
            "text": "I don’t get into the weeds; details are for others.",
            "r": 1
          }
        ],
        "note": "Dive Deep: stay connected to the details, audit often, and be sceptical when numbers and anecdotes disagree. No task is beneath you."
      },
      {
        "id": "f13",
        "t": "BB",
        "options": [
          {
            "text": "I disagree openly when I think a decision is wrong, then commit fully once it’s made.",
            "r": 4
          },
          {
            "text": "I raise my concerns privately with the decision maker.",
            "r": 3
          },
          {
            "text": "I go along with the decision to keep the team united.",
            "r": 2
          },
          {
            "text": "I keep doing things my way if I disagree with the decision.",
            "r": 1
          }
        ],
        "note": "Have Backbone; Disagree and Commit: challenge respectfully, don’t trade the right answer for harmony, and once it’s decided, commit wholly. Working around a decision you lost is the worst option."
      },
      {
        "id": "f14",
        "t": "DR",
        "options": [
          {
            "text": "I deliver what I promised and find a way around setbacks.",
            "r": 4
          },
          {
            "text": "I keep stakeholders informed when things change.",
            "r": 3
          },
          {
            "text": "I adjust the goal when circumstances change.",
            "r": 2
          },
          {
            "text": "I explain clearly why a result wasn’t possible.",
            "r": 1
          }
        ],
        "note": "Deliver Results: rise to the occasion and never settle. Keeping people informed is good practice; lowering the goal or explaining away a miss fits least."
      },
      {
        "id": "f15",
        "t": "EB",
        "options": [
          {
            "text": "I work to make my team a place where people can learn, grow and feel safe.",
            "r": 4
          },
          {
            "text": "I treat my teammates fairly and with respect.",
            "r": 3
          },
          {
            "text": "I focus on results; team morale takes care of itself.",
            "r": 2
          },
          {
            "text": "I push people hard and expect them to handle their own stress.",
            "r": 1
          }
        ],
        "note": "Strive to be Earth’s Best Employer (added in 2021) asks leaders to create a safer, more productive, more diverse and fair workplace where people grow. Ignoring morale, or pushing people without support, fits least."
      },
      {
        "id": "f16",
        "t": "SR",
        "options": [
          {
            "text": "I think about the wider effects of my work on people, communities and the planet.",
            "r": 4
          },
          {
            "text": "I follow the rules and policies that apply to my work.",
            "r": 3
          },
          {
            "text": "I focus on my customers and leave wider effects to specialist teams.",
            "r": 2
          },
          {
            "text": "If something is legal and growing fast, I don’t worry about side effects.",
            "r": 1
          }
        ],
        "note": "Success and Scale Bring Broad Responsibility (added in 2021): at Amazon’s size, leaders must think about their impact on communities and the world, and do better every day. Following the rules is the minimum, so it’s second."
      }
    ]
  },
  "sjt": {
    "title": "Work simulation",
    "intro": "Like the work simulation in Amazon’s online assessment, these are everyday situations on a software team. Pick the action you would be MOST likely to take and the one you would be LEAST likely to take. Read carefully: the differences between options are often small.",
    "items": [
      {
        "id": "j1",
        "t": "CO",
        "text": "Usage data shows many customers abandon a checkout flow your team just launched. Your manager is happy because the launch hit its date.",
        "options": [
          {
            "text": "Look at support tickets and session data to find where customers get stuck, then propose a fix.",
            "r": 4,
            "why": "Starts from the customer’s problem and uses evidence to fix it."
          },
          {
            "text": "Run an A/B test of the new flow against the old one before changing anything.",
            "r": 3,
            "why": "Data-driven, but slower than first finding where customers struggle."
          },
          {
            "text": "Add the issue to the backlog for next quarter’s planning.",
            "r": 2,
            "why": "Acknowledges the problem but leaves customers stuck for months."
          },
          {
            "text": "Leave it: the launch met its goals and the numbers may settle.",
            "r": 1,
            "why": "Treats shipping as the goal instead of the customer’s outcome."
          }
        ]
      },
      {
        "id": "j2",
        "t": "OW",
        "text": "At 11 pm you notice an alert firing for another team’s service that your feature depends on. Their on-call engineer hasn’t acknowledged it.",
        "options": [
          {
            "text": "Page their on-call, and while you wait, gather logs and the customer impact so they can act fast.",
            "r": 4,
            "why": "Owns the outcome without overstepping into another team’s system."
          },
          {
            "text": "Post the alert details in their team channel and check back in the morning.",
            "r": 3,
            "why": "Raises it, but customers may suffer all night."
          },
          {
            "text": "Restart their service yourself to clear the alert.",
            "r": 2,
            "why": "Acts, but changing another team’s production system without them can make things worse."
          },
          {
            "text": "Ignore it: it’s their service and their on-call rotation.",
            "r": 1,
            "why": "“That’s not my job” is the opposite of Ownership."
          }
        ]
      },
      {
        "id": "j3",
        "t": "IS",
        "text": "Your team spends about six hours a week building a report by hand from three systems. Everyone dislikes it, but it has been done this way for years.",
        "options": [
          {
            "text": "Spend a few days automating it, starting with the slowest step, and share the time saved.",
            "r": 4,
            "why": "Simplifies the work for good and frees the team for more valuable things."
          },
          {
            "text": "Write a checklist to make the manual process faster and less error-prone.",
            "r": 3,
            "why": "A real improvement, but it keeps the waste instead of removing it."
          },
          {
            "text": "Ask your manager to hire a contractor to take over the report.",
            "r": 2,
            "why": "Adds cost and moves the problem rather than solving it."
          },
          {
            "text": "Keep doing it as it is; it works, and changing it is risky.",
            "r": 1,
            "why": "Accepts “we’ve always done it this way”, which Invent and Simplify pushes against."
          }
        ]
      },
      {
        "id": "j4",
        "t": "AR",
        "text": "You’re confident about the database for a new service. A junior engineer raises a concern about write volume that you hadn’t considered.",
        "options": [
          {
            "text": "Take it seriously, check it with numbers, and change the plan if the data supports it.",
            "r": 4,
            "why": "Seeks out disconfirming evidence and lets data, not seniority, decide."
          },
          {
            "text": "Thank them and ask them to write it up so the team can review it later.",
            "r": 3,
            "why": "Respectful, but delays a check that is cheap to do now."
          },
          {
            "text": "Ask a senior colleague whether the concern is worth looking at.",
            "r": 2,
            "why": "Defers to rank instead of judging the evidence yourself."
          },
          {
            "text": "Explain why your choice is right and move on.",
            "r": 1,
            "why": "Dismisses a challenge to your view, the opposite of Are Right, A Lot."
          }
        ]
      },
      {
        "id": "j5",
        "t": "LC",
        "text": "Your team will adopt a technology none of you has used. The project starts in a month.",
        "options": [
          {
            "text": "Build a small prototype now, read the docs, and share what you learn with the team.",
            "r": 4,
            "why": "Curious, hands-on, and it helps the whole team learn."
          },
          {
            "text": "Take an online course and finish it before the project starts.",
            "r": 3,
            "why": "Shows a will to learn, but more slowly and only for yourself."
          },
          {
            "text": "Wait for the project to start and learn as you go.",
            "r": 2,
            "why": "Reactive: the team loses a month it could have used."
          },
          {
            "text": "Argue for sticking with the tools the team already knows.",
            "r": 1,
            "why": "Avoids learning instead of embracing it."
          }
        ]
      },
      {
        "id": "j6",
        "t": "HD",
        "text": "A new hire on your team is struggling, and their code reviews keep getting rejected. You’re busy with your own deadline.",
        "options": [
          {
            "text": "Set up short pairing sessions this week and give specific, kind feedback on their reviews.",
            "r": 4,
            "why": "Invests in their growth, which pays back quickly."
          },
          {
            "text": "Point them to the team’s coding guidelines and some good past reviews.",
            "r": 3,
            "why": "Helpful but hands-off."
          },
          {
            "text": "Take over their tasks so your project isn’t delayed.",
            "r": 2,
            "why": "Protects the deadline but stops them from learning."
          },
          {
            "text": "Tell your manager they may not be a good fit.",
            "r": 1,
            "why": "Labels someone before helping them develop."
          }
        ]
      },
      {
        "id": "j7",
        "t": "HS",
        "text": "A code review shows a feature works but has no tests and copies logic from another module. Launch is in two days.",
        "options": [
          {
            "text": "Ask for the tests and the shared-logic fix, and help the author finish them before launch.",
            "r": 4,
            "why": "Holds the bar and helps make it achievable on time."
          },
          {
            "text": "Approve it with a tracked follow-up ticket for tests and cleanup, due right after launch.",
            "r": 3,
            "why": "A reasonable trade-off, as long as the ticket really gets done."
          },
          {
            "text": "Block the launch until the whole module is redesigned.",
            "r": 2,
            "why": "High standards without judgment: it misses the date for more than the problem needs."
          },
          {
            "text": "Approve it as it is; it works and the deadline matters most.",
            "r": 1,
            "why": "Ships known problems with no plan to fix them."
          }
        ]
      },
      {
        "id": "j8",
        "t": "TB",
        "text": "You’re asked to cut your service’s latency by 10% this quarter. You believe a redesign could cut it by 70% over a year.",
        "options": [
          {
            "text": "Deliver this quarter’s goal and write a short proposal for the redesign showing the long-term gain.",
            "r": 4,
            "why": "Delivers now and makes the case for the bold idea."
          },
          {
            "text": "Hit the 10% goal and mention the redesign idea in your next one-to-one.",
            "r": 3,
            "why": "Raises the idea, but without a case it is easy to ignore."
          },
          {
            "text": "Focus only on the 10% goal; bigger ideas can wait.",
            "r": 2,
            "why": "Thinks small and leaves a big win on the table."
          },
          {
            "text": "Drop the quarterly goal and start the redesign on your own.",
            "r": 1,
            "why": "Thinks big but breaks a commitment without agreement."
          }
        ]
      },
      {
        "id": "j9",
        "t": "BA",
        "text": "You need to pick a logging library for a new internal tool. Two options look equally good, and the team has debated for a week.",
        "options": [
          {
            "text": "Pick one now, note that it’s easy to switch, and revisit if problems come up.",
            "r": 4,
            "why": "A reversible decision made quickly, with a calculated risk."
          },
          {
            "text": "Spend a day testing both on a realistic workload, then decide.",
            "r": 3,
            "why": "Sensible, but more analysis than an easily reversed choice needs."
          },
          {
            "text": "Schedule another meeting to reach full agreement.",
            "r": 2,
            "why": "Consensus over speed; the debate keeps costing time."
          },
          {
            "text": "Wait for an architecture review board to make the call.",
            "r": 1,
            "why": "Hands a small, reversible decision to a slow process."
          }
        ]
      },
      {
        "id": "j10",
        "t": "FR",
        "text": "Your manager asks what you need to deliver a new feature by the end of the quarter. It looks tight with the current team.",
        "options": [
          {
            "text": "Cut scope to what customers need most, reuse existing services, and ask for help only to cover the remaining gap.",
            "r": 4,
            "why": "Resourceful: does more with less and asks only for what’s needed."
          },
          {
            "text": "Ask for one extra engineer, with a clear case for what they’d deliver.",
            "r": 3,
            "why": "Reasonable when the return is clear, but it skips looking for leaner options first."
          },
          {
            "text": "Ask for two extra engineers to be safe.",
            "r": 2,
            "why": "Pads the request instead of being resourceful."
          },
          {
            "text": "Ask for a bigger budget and a new team so it can be done properly.",
            "r": 1,
            "why": "Treats more resources as the answer by default."
          }
        ]
      },
      {
        "id": "j11",
        "t": "ET",
        "text": "A change you made caused a 30-minute outage. Nobody knows yet that it was your change.",
        "options": [
          {
            "text": "Tell the team straight away, help fix it, and write up the cause and how to prevent it.",
            "r": 4,
            "why": "Openly self-critical: the fastest way to fix it and keep trust."
          },
          {
            "text": "Fix it quickly and mention your part in the incident review.",
            "r": 3,
            "why": "Honest in the end, but slower to share information that helps others."
          },
          {
            "text": "Fix it quietly and say nothing unless asked.",
            "r": 2,
            "why": "Hiding it damages trust when it comes out, and it usually does."
          },
          {
            "text": "Point out that the test suite should have caught it.",
            "r": 1,
            "why": "Shifts blame instead of owning the mistake."
          }
        ]
      },
      {
        "id": "j12",
        "t": "DD",
        "text": "A dashboard shows sign-ups up 40% this week. Everyone is celebrating, but payment errors have also risen.",
        "options": [
          {
            "text": "Look at the raw data to check whether the two changes are linked before anyone acts on the numbers.",
            "r": 4,
            "why": "Sceptical when signals disagree, and checks the details yourself."
          },
          {
            "text": "Ask the analytics team to confirm the sign-up number.",
            "r": 3,
            "why": "A good instinct, but it hands off the digging."
          },
          {
            "text": "Celebrate the growth and raise the payment errors as a separate issue.",
            "r": 2,
            "why": "Misses that the two may be connected (bots, duplicate sign-ups)."
          },
          {
            "text": "Trust the dashboard; experts built it.",
            "r": 1,
            "why": "Takes a summary on faith when the data looks odd."
          }
        ]
      },
      {
        "id": "j13",
        "t": "BB",
        "text": "A principal engineer proposes a design you believe will fail at peak traffic. Others in the meeting seem to agree with them.",
        "options": [
          {
            "text": "Say clearly that you disagree, share your load numbers, and suggest a quick test to settle it.",
            "r": 4,
            "why": "Backbone: challenges respectfully with data, even against seniority and the room."
          },
          {
            "text": "Raise your concern privately with the principal after the meeting.",
            "r": 3,
            "why": "Respectful, but the group decides without seeing your data."
          },
          {
            "text": "Stay quiet; they have more experience.",
            "r": 2,
            "why": "Trades the right answer for harmony."
          },
          {
            "text": "Agree in the meeting but build your part your own way.",
            "r": 1,
            "why": "Neither disagrees openly nor commits; it undermines the team."
          }
        ]
      },
      {
        "id": "j14",
        "t": "DR",
        "text": "Two weeks before launch, a team you depend on says their API won’t be ready in time.",
        "options": [
          {
            "text": "Agree a reduced version with them that you can launch with, plan a fallback, and update stakeholders.",
            "r": 4,
            "why": "Finds a way to deliver despite the setback, and keeps people informed."
          },
          {
            "text": "Tell stakeholders straight away that the launch will slip and set a new date.",
            "r": 3,
            "why": "Transparent, but gives up on delivering before trying other options."
          },
          {
            "text": "Wait a week in case they catch up.",
            "r": 2,
            "why": "Hope isn’t a plan, and it wastes the time you have to react."
          },
          {
            "text": "Escalate that the other team caused the delay.",
            "r": 1,
            "why": "Focuses on blame, not on results."
          }
        ]
      },
      {
        "id": "j15",
        "t": "EB",
        "text": "A teammate has seemed exhausted for weeks and has stopped speaking up in meetings.",
        "options": [
          {
            "text": "Check in with them privately, ask how they’re doing, and help rebalance their work if needed.",
            "r": 4,
            "why": "Cares for the person and acts on it."
          },
          {
            "text": "Mention to your manager that they might be overloaded.",
            "r": 3,
            "why": "Well meant, but going around them first can feel like being reported."
          },
          {
            "text": "Give them space; it’s their business.",
            "r": 2,
            "why": "Respects privacy but leaves them on their own."
          },
          {
            "text": "Ignore it as long as their work gets done.",
            "r": 1,
            "why": "Treats people as output, the opposite of this principle."
          }
        ]
      },
      {
        "id": "j16",
        "t": "SR",
        "text": "You’re about to launch a feature that uses customers’ location data to improve recommendations. It’s legal, but you’re not sure customers would expect it.",
        "options": [
          {
            "text": "Raise it with the team, propose a clear opt-in and limits on the data, and get a privacy review before launch.",
            "r": 4,
            "why": "Thinks about the wider effect and builds trust in from the start."
          },
          {
            "text": "Launch, then add a setting to turn it off.",
            "r": 3,
            "why": "Fixes it after the fact, once trust may already be lost."
          },
          {
            "text": "Launch as planned; legal has approved it.",
            "r": 2,
            "why": "Legal is the minimum, not the bar."
          },
          {
            "text": "Collect more data than needed in case it’s useful later.",
            "r": 1,
            "why": "Grows the risk to customers for no clear benefit."
          }
        ]
      }
    ]
  }
};
