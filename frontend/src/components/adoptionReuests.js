// ── Adoption Requests — localStorage layer ─────────────────────────────────────
// TODO: swap every function body with real API calls when backend is ready
// Storage key: 'pawlink_adoption_requests' → [{ petId, petName, shopName, status, submittedAt }]

const STORAGE_KEY = 'pawlink_adoption_requests'

export const getRequests = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

export const getRequestForPet = (petId) => {
  // TODO: GET /api/adoptions?petId=:petId
  return getRequests().find(r => r.petId === Number(petId)) || null
}

export const saveRequest = (petId, petName, shopName) => {
  // TODO: POST /api/adoptions { petId, ...formData }
  const requests = getRequests().filter(r => r.petId !== Number(petId)) // replace if exists
  requests.push({
    petId: Number(petId),
    petName,
    shopName,
    status: 'pending',
    submittedAt: new Date().toISOString(),
  })
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests))
}

export const cancelRequest = (petId) => {
  // TODO: DELETE /api/adoptions/:id
  const updated = getRequests().filter(r => r.petId !== Number(petId))
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
}