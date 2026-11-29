// Fictional gateway result. A real application would verify a signed server response.
export function simulate(reference, option) {
  return option === 'Mismatch'
    ? {reference:reference + '-INVALID', status:'Successful'}
    : {reference, status:option};
}
