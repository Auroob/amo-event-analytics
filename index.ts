
/**
* ============================================================
* 3) EVENT ANALYTICS
* ============================================================
*
* Implement:
*   solve(events, queries) -> QueryResult[]
*
* ------------------------------------------------------------
* RULES
* ------------------------------------------------------------
*
* 1) Deduplication (global)
*    Ignore an event if the same (userId, type) occurred
*    within the previous 300 seconds.
*
*    - Deduplication is global (campaign is ignored).
*    - Only the first event in any 300s window is counted.
*
*
* 2) Campaign filter
*    - If query.campaign is provided, only count events
*      from that campaign.
*    - If omitted, count events from all campaigns.
*
*
* ------------------------------------------------------------
*/

type EventType = "invite_sent" | "invite_accepted" | "signup_completed";

type EventObject = {
 ts: number;        // unix seconds
 userId: string;
 campaign: string;
 type: EventType;
};

type Query = {
 startTs: number;   // inclusive
 endTs: number;     // exclusive
 campaign?: string; // optional filter
};

type QueryResult = {
 sent: number;
 accepted: number;
 signup: number;
};

function solve(events: EventObject[], queries: Query[]): QueryResult[] {
 // 1. Deduplication
 const activeWindow = new Map<string, number>();
 const dedupedEvents: EventObject[] = [];

 for (const event of events){
  const key = `${event.userId}|${event.type}`;
  const timeTs = activeWindow.get(key); 

  if (timeTs == undefined || event.ts - timeTs >= 300){
    dedupedEvents.push(event);
    activeWindow.set(key, event.ts); 
  }
 }

 //2. Campaign Filter
 const result: QueryResult[] = [];

 for (const query of queries){
  let sent = 0, accepted = 0, signup = 0;
  for (const dedupedEvent of dedupedEvents){
    if(dedupedEvent.ts < query.startTs || dedupedEvent.ts > query.endTs) continue;
    if(query.campaign && dedupedEvent.campaign !== query.campaign) continue;

    if(dedupedEvent.type == "invite_sent"){
      sent++;
    }
    else if(dedupedEvent.type == "invite_accepted"){
      accepted++;
    }
    else if(dedupedEvent.type == "signup_completed"){
      signup++;
    }
  }
    result.push({sent, accepted, signup});
 }

 return result;
}

/* Example */
const events1: EventObject[] = [
 { ts: 1000, userId: "u1", campaign: "a", type: "invite_sent" },
 { ts: 1100, userId: "u1", campaign: "a", type: "invite_sent" }, // dup -> ignore
 { ts: 1200, userId: "u1", campaign: "a", type: "invite_accepted" },

 { ts: 1300, userId: "u2", campaign: "b", type: "invite_sent" },
 { ts: 1400, userId: "u2", campaign: "b", type: "invite_accepted" },
 { ts: 1500, userId: "u2", campaign: "b", type: "signup_completed" },
];

const queries1: Query[] = [
 { startTs: 900, endTs: 1600 },
 { startTs: 900, endTs: 1600, campaign: "a" },
 { startTs: 900, endTs: 1600, campaign: "b" },
];

console.log("EX1:", JSON.stringify(solve(events1, queries1), null, 2));
// Expected:
// [
//   { sent: 2, accepted: 2, signup: 1 },
//   { sent: 1, accepted: 1, signup: 0 },
//   { sent: 1, accepted: 1, signup: 1 }
// ]

