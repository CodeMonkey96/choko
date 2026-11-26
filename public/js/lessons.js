/* Choko · lessons.html (script 1) · © Choko. All rights reserved. */
document.getElementById("printAll").onclick=()=>{ document.body.classList.remove("only"); print(); };
const PACKS=[
{id:"budget",ic:"💰",n:"Budget",href:"data-airtime-budget.html",time:"45 minutes",
 big:"A budget gives every rand a job before you spend it.",
 caps:[["Grade 4–6","Life Skills: Personal and Social Well-being","Making choices; needs and wants; personal responsibility"],
       ["Grade 7","EMS: Financial literacy","Savings; budgets (definition, income, expenditure, personal budget); income and expenses"],
       ["Grade 8–9","EMS: The economy / Financial literacy","Standard of living; the National Budget as a bigger version of a personal budget"],
       ["Grade 10–12","Life Orientation: Development of the self in society","Decision-making and goal setting; managing personal resources"]],
 out:["Tell the difference between needs and wants","Split an allowance into a simple budget with a savings goal","Explain why an emergency fund matters","Spot an expensive way to buy data or airtime"],
 vocab:["budget","income","expense","needs","wants","savings goal","emergency fund","inflation","buy now, pay later"],
 hook:"Ask: \"If someone gave you R700 for a month, what would you spend it on first?\" List answers on the board and sort them into needs and wants together.",
 play:"Learners split their allowance into jars, then survive four weeks of surprises (taxi fares go up, a cracked phone, birthday money, a scam SMS).",
 q:{junior:["Which jar ran out first? Why?","What is the difference between a need and a want? Give an example from the game.","What did you do with Gogo's birthday money? Would you do the same again?"],
    middle:["Which data plan did you choose, and was it the cheapest per GB?","Was \"buy now, pay later\" for the sneakers a good deal? Work out the real cost.","How did your health bar change when you ran out of money?"],
    senior:["How would your budget change if prices rose 6% a year?","Compare borrowing from a friend, a bank and a mashonisa. What does each really cost?","What would a realistic emergency fund be for you right now?"]},
 apply:"Each learner writes a one-month budget for their own pocket money (or an imagined R500) with at least one savings goal.",
 ws:["Item","Need or want?","Planned (R)","Actual (R)"],
 exit:"Write one money habit you will try this week.",
 home:"Ask an adult at home: \"What is one thing you always budget for first?\" Write down their answer.",
 rubric:[["Not yet","Spends without a plan; mixes up needs and wants."],["Getting there","Has a plan but no savings goal or buffer."],["Got it","Plans every rand, saves first, keeps a small buffer for surprises."]],
 dash:"In the Facilitator dashboard, check 🧠 What they learnt for Budget and the ❤️ Financial health bands. Learners under 40 health often skipped saving early in the month."},
{id:"year",ic:"📅",n:"The Year",href:"money-year.html",time:"60 minutes (or play over several lessons)",
 big:"Small choices every month add up to big results over a year.",
 caps:[["Grade 4–6","Life Skills: Personal and Social Well-being","Goal setting; consequences of choices"],
       ["Grade 7","EMS: Financial literacy","Savings; budgets; income and expenses over time"],
       ["Grade 8–9","EMS: The economy","Standard of living; inflation and prices; markets"],
       ["Grade 10–12","Life Orientation: Development of the self in society; Careers and career choices","Goal setting; managing income from part-time work; planning for the future"]],
 out:["Plan for two savings goals over 12 months","Explain how inflation and pay cuts affect a budget","Compare saving, investing and \"get rich quick\" schemes","Recognise how a loan shark debt grows"],
 vocab:["inflation","interest","investment","index fund","risk","debt","credit score","fixed deposit"],
 hook:"Show two prices for the same thing a year apart (e.g. a loaf of bread). Ask: \"What happened? What does it mean for your pocket money?\"",
 play:"Learners live a whole year as one of four characters: changing income, rising prices, investments, scams and two big goals.",
 q:{junior:["Did you reach your first goal? What helped?","What surprise was hardest to deal with?","Why do prices go up over time?"],
    middle:["Which was better for you: the index fund or HypeCoin? Why?","What happened when you borrowed from the mashonisa?","Which choice came back later in the year?"],
    senior:["Explain how your net worth chart moved through the year.","Was the crash month a reason to sell your investments? Why or why not?","How does this connect to the money you might earn after school?"]},
 apply:"In pairs, learners plan a 12-month savings plan for a real goal (school trip, phone, matric farewell) including one 'bad month'.",
 ws:["Month","Money in (R)","Money out (R)","Saved this month (R)"],
 exit:"Name one choice that helped you later in the year, and one you would change.",
 home:"With an adult, find one price that has gone up this year. How much did it change?",
 rubric:[["Not yet","Focuses only on this month; misses goals."],["Getting there","Saves for goals but gets knocked off by surprises."],["Got it","Plans for goals and surprises; explains inflation and risk."]],
 dash:"The Year is long, so check 🎮 Games played: many 'opened' with few 'finished' means learners need more time. Saves let them continue next lesson."},
{id:"scam",ic:"🕵️",n:"Scam Spotter",href:"scam-spotter.html",time:"40 minutes",
 big:"If they rush you, ask for a PIN or OTP, or you must pay to win, it's a scam.",
 caps:[["Grade 4–6","Life Skills: Personal and Social Well-being","Personal safety; making safe choices online"],
       ["Grade 7","EMS: Financial literacy","Savings and banking: protecting your money"],
       ["Grade 8–9","EMS: Financial literacy","Banking and transactions; consumer awareness"],
       ["Grade 10–12","Life Orientation: Development of the self in society; Democracy and human rights","Risky behaviour and safety; consumer rights; reporting fraud"]],
 out:["Name at least three red flags in a message","Explain why you never share a PIN or OTP","Tell a real bank message from a fake one","Know where to report a scam"],
 vocab:["scam","phishing","red flag","OTP","PIN","SIM swap","money mule","verify"],
 hook:"Read out a (made-up) SMS: \"You WON R5,000! Send R50 airtime to claim.\" Ask for a show of hands: legit or scam? Why?",
 play:"Round 1: legit or scam for each message. Round 2: tap every red flag. Hard mode gives 15 seconds per message.",
 q:{junior:["What made you think a message was a scam?","Who should you tell if you get a strange message?","Why would someone pretend to be your bank?"],
    middle:["Which scam almost fooled you? What was the trick?","Why is an OTP so valuable to a criminal?","What is a money mule and why is it a crime?"],
    senior:["How did falling for a PIN or OTP scam affect your credit score in the game? Why does that happen in real life?","How can you check whether a message really comes from your bank?","What would you do in the first hour after a SIM swap?"]},
 apply:"Groups write their own fake scam message with at least three red flags, then swap and spot each other's flags.",
 ws:["Red flag I spotted","Why it's suspicious","What I would do"],
 exit:"Write the three red flags you will always look for.",
 home:"Show an adult at home the 'never share your PIN or OTP' rule. Ask if they have ever had a scam message.",
 rubric:[["Not yet","Judges by how official it looks."],["Getting there","Spots obvious scams but misses subtle ones."],["Got it","Checks sender, links, urgency and requests; knows to verify and report."]],
 dash:"Look for learners whose 📊 credit dropped in Scam Spotter: they fell for PIN or OTP scams and are worth a quick follow-up."},
{id:"bank",ic:"🏦",n:"Bank Match",href:"bank-match.html",time:"40 minutes",
 big:"Different money jobs need different bank products, and every product has a cost.",
 caps:[["Grade 4–6","Life Skills: Personal and Social Well-being","Making responsible choices"],
       ["Grade 7","EMS: Financial literacy","Savings: banks, savings accounts and interest"],
       ["Grade 8–9","EMS: Financial literacy","Credit transactions (debtors and creditors); banking"],
       ["Grade 10–12","Life Orientation: Careers and career choices","Managing a salary; banking, credit and debt after school"]],
 out:["Match a money need to the right product (savings, notice, fixed deposit, credit card, loan, funeral cover)","Explain bank fees and interest","Compare a bank loan with a loan shark","Explain how a credit score is built"],
 vocab:["transaction account","savings account","notice deposit","fixed deposit","tax-free savings","credit card","overdraft","interest","fees","credit score"],
 hook:"Hold up three envelopes: 'today', 'in 1 year', 'in 5 years'. Ask where money for each should be kept.",
 play:"Each month brings a life moment. Learners pick the best product; good matches earn interest, wrong ones cost money. Run short and a bank or a mashonisa offers a loan.",
 q:{junior:["Why is a savings account a good place for birthday money?","What is a bank fee?","Why is borrowing to buy a want risky?"],
    middle:["When does a credit card cost you nothing, and when does it cost a lot?","Why did the bank say no to a loan when your credit was low?","Compare what you'd pay back to the bank and to the mashonisa."],
    senior:["Which products would you open with your first salary? In what order?","How does paying on time change your credit score, and why does it matter for a car or home later?","What is the R36,000 tax-free savings limit for?"]},
 apply:"Learners design their 'money toolkit' for after school: which 3 products they would use and why.",
 ws:["Life moment","Best product","Why","Cost or fee"],
 exit:"Finish the sentence: \"Before I borrow, I will…\"",
 home:"Ask an adult which bank products they use and what the monthly fee is.",
 rubric:[["Not yet","Picks products at random; ignores fees."],["Getting there","Matches most needs but forgets costs."],["Got it","Matches needs, weighs fees and interest, avoids high-cost credit."]],
 dash:"The 🦈 loan shark column and ❤️ health show who borrowed badly. Product cards collected show how much of the product range each learner explored."},
{id:"jse",ic:"📈",n:"JSE Climb",href:"jse-climb.html",time:"45 minutes",
 big:"Spread your money out, think long-term, and don't panic when markets fall.",
 caps:[["Grade 4–6","Life Skills: Personal and Social Well-being","Patience and long-term goals"],
       ["Grade 7","EMS: Financial literacy","Savings and investments"],
       ["Grade 8–9","EMS: The economy","Markets; price theory; how news moves prices"],
       ["Grade 10–12","Life Orientation: Careers and career choices; Development of the self in society","Investing a salary; long-term planning; risk"]],
 out:["Explain what a share is","Explain diversification","Explain why panic-selling locks in losses","Compare trading a lot with buying and holding"],
 vocab:["share","JSE","dividend","diversification","risk","volatility","index fund","fees"],
 hook:"Ask: \"Would you rather own a piece of a mine, a shop, a bank or a solar farm? Why?\"",
 play:"Learners invest R10,000 in six made-up companies over several years. News moves prices, a crash always comes, and Lazy Lerato buys everything and holds.",
 q:{junior:["What does it mean to own a share in a company?","What happened when the market crashed?","Why is it good to have more than one company?"],
    middle:["Did you beat Lazy Lerato? Why or why not?","Which news headline moved your shares the most?","How much did trading fees cost you?"],
    senior:["Explain diversification using your own game portfolio.","Why do index funds often beat active traders?","How does borrowing to invest change your risk?"]},
 apply:"Learners build a 'calm investor' rule card: three rules they would follow with real money.",
 ws:["Company / sector","Why I chose it","What happened","What I learnt"],
 exit:"Write one reason not to sell when prices drop.",
 home:"Explain to an adult what a share is and what diversification means.",
 rubric:[["Not yet","Picks one company; panics in the crash."],["Getting there","Spreads money but trades too often."],["Got it","Diversifies, holds through the crash, explains fees and risk."]],
 dash:"Compare learners' results with Lazy Lerato in the Results tab: most learners don't beat her, which is a great discussion starter."}
];
const AGES=[["junior","Grade 4–7"],["middle","Grade 8–9"],["senior","Grade 10–12"]];
document.getElementById("toc").innerHTML=PACKS.map(p=>`<a href="#${p.id}">${p.ic} ${p.n}</a>`).join("");
document.getElementById("packs").innerHTML=PACKS.map(p=>`<section class="pack" id="${p.id}">
  <button class="btn printbtn" data-print="${p.id}">🖨 Print this lesson</button>
  <h2>${p.ic} ${p.n}: lesson plan</h2>
  <p class="meta">${p.time} · Game: ${location.host||"Choko"}/${p.href} · Learners need a Choko class code</p>
  <p><b>Big idea:</b> ${p.big}</p>
  <h3>CAPS links</h3>
  <table><tr><th>Grade</th><th>Subject and topic</th><th>Content it supports</th></tr>${p.caps.map(c=>`<tr><td>${c[0]}</td><td>${c[1]}</td><td>${c[2]}</td></tr>`).join("")}</table>
  <h3>Learners will be able to</h3><ul>${p.out.map(o=>`<li>${o}</li>`).join("")}</ul>
  <h3>Key words</h3><p class="vocab">${p.vocab.map(v=>`<span>${v}</span>`).join("")}</p>
  <h3>Lesson flow</h3><ol class="flow">
    <li><b>Hook (5 min)</b> ${p.hook}</li>
    <li><b>Warm-up quiz (3 min)</b> Built into the game${["budget","year","scam"].includes(p.id)?"":" (Bank Match and JSE Climb start straight away)"}.</li>
    <li><b>Play (15–20 min)</b> ${p.play}</li>
    <li><b>Discuss (10–15 min)</b> Use the questions for your grade below.</li>
    <li><b>Apply (10 min)</b> ${p.apply}</li>
    <li><b>Exit ticket (2 min)</b> ${p.exit}</li></ol>
  <h3>Discussion questions</h3>
  <div class="cols">${AGES.map(([k,l])=>`<div><h4>${l}</h4><ul>${p.q[k].map(x=>`<li>${x}</li>`).join("")}</ul></div>`).join("")}</div>
  <h3>Worksheet</h3>
  <div class="ws"><p><b>Name:</b> ____________________ &nbsp; <b>Class:</b> ________</p>
    <table><tr>${p.ws.map(h=>`<th>${h}</th>`).join("")}</tr>${[1,2,3,4,5].map(()=>`<tr>${p.ws.map(()=>"<td></td>").join("")}</tr>`).join("")}</table>
    <p><b>Exit ticket:</b> ${p.exit}<br>______________________________________________________________</p></div>
  <h3>Quick assessment</h3>
  <table><tr>${p.rubric.map(r=>`<th>${r[0]}</th>`).join("")}</tr><tr>${p.rubric.map(r=>`<td>${r[1]}</td>`).join("")}</tr></table>
  <h3>Take-home family task</h3><p>${p.home}</p>
  <p class="note"><b>Using the dashboard:</b> ${p.dash}</p>
</section>`).join("");
document.querySelectorAll("[data-print]").forEach(b=>b.onclick=()=>{
  document.querySelectorAll(".pack").forEach(s=>s.classList.toggle("show",s.id===b.dataset.print));
  document.body.classList.add("only"); print(); setTimeout(()=>document.body.classList.remove("only"),500);
});
