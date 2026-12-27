// Only a coat number may be shared. The ending is earned at the finish.
export function choice(fragment,stored){
 const m=/^#coat-([0-5])$/.exec(fragment)
 return m?Number(m[1]):/^[0-5]$/.test(stored??'')?Number(stored):0
}
