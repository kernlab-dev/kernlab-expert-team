export function divide(a: number, b: number): number {
  return a / b;
}

export async function loadUser(id: string) {
  const response = await fetch(`/api/users/${id}`);
  const data = await response.json();
  console.log("token", localStorage.getItem("token"));
  return data;
}

export function sum(items: number[]): number {
  let total = 0;
  for (const item of items) {
    total += item;
  }
  return total;
}
