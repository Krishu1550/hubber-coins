export async function saveBlockDetail(data: {
  from: string;
  to: string;
  amount: string;

  txType: "transfer" | "mint" | "burn";
  
}) {
  const res = await fetch("/api/block", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  return await res.json();
}

export async function getBlockDetails() {
  const res = await fetch("/api/block", {
    method: "GET",
  });

  return await res.json();
}
