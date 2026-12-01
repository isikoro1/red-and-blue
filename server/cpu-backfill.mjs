// Initial rooms only. CPU votes are reproducible, server-owned and separate from human votes.
export const initialCpuSizes=Object.freeze(Array(10).fill(10));
export function cpuVotes(roomId,humanVotes){
 const size=initialCpuSizes[roomId-1]||0;
 const remaining=Math.max(0,size-humanVotes);
 // A fixed shuffled sequence per room means one CPU disappears per new human vote.
 let x=(roomId*2654435761)>>>0;
 const votes=[];
 for(let i=0;i<size;i++){x^=x<<13;x^=x>>>17;x^=x<<5;votes.push((x>>>0)%2);}
 return votes.slice(0,remaining);
}
export function combineVotes(roomId,humanCounts){
 const humanVoteCount=humanCounts.reduce((a,b)=>a+b,0);
 const cpu=cpuVotes(roomId,humanVoteCount);
 const cpuCounts=[0,0,0];for(const c of cpu)cpuCounts[c]++;
 return {humanVoteCount,cpuCount:cpu.length,humanCounts,cpuCounts,counts:humanCounts.map((n,i)=>n+cpuCounts[i])};
}
export async function ensureInitialRooms(db){
 // Existing databases have room 1. Explicit IDs and OR IGNORE preserve all existing votes.
 await db.prepare("INSERT OR IGNORE INTO rooms(id,kind,created_at) VALUES (1,'humanity',unixepoch()),(2,'humanity',unixepoch()),(3,'humanity',unixepoch()),(4,'humanity',unixepoch()),(5,'humanity',unixepoch()),(6,'humanity',unixepoch()),(7,'humanity',unixepoch()),(8,'humanity',unixepoch()),(9,'humanity',unixepoch()),(10,'humanity',unixepoch())").run();
}
