import { createContext, useContext, useState } from 'react'

const MOCK_USERS = [ { id: 'user', firstName: 'Nasro', lastName: 'Ben', role: 'User', bio: 'Passionate pet advocate and dedicated parent to two energetic Golden Retrievers. Always exploring the best organic treats and local walking trails.', memberSince: '2023-04-12T00:00:00Z', location: 'Djelfa', profilePhoto: '/default-avatar.jpg', jobTitle: '', telegram: '', },
   { id: 'vet',name: 'Dr. Mosfa', role: 'Vet', specialty: 'Small mammals, internal medicine & preventive wellness', bio: 'Compassionate care for your furry family members. Specializing in small mammals, internal medicine, and preventive wellness for pets.', profilePhoto: null, isOnline: true, telegram: 'drmosfa', todayAppointments: 8, totalPatients: 120, rating: 4.9, totalReviews: 120, patientsServed: 42, avgConsultation: '24m', patientsChange: '+12%', consultationChange: '-5%', },
    {id:'petshop', name: 'Pawlink Pet Shop', role: 'PetShop', bio: 'Providing premium care, organic treats, and finding forever homes for our furry friends since 2015.', profilePhoto: null, totalAdoptions: 12, rating: 4.3, monthlyVisits: 843, }  ] // users above

const UserContext = createContext(null)

export const UserProvider = ({ children }) => {

  const [user, setUser] = useState(MOCK_USERS[0])

  const switchUser = (id) => {
    const selected = MOCK_USERS.find(u => u.id === id)

    if (selected) {
      setUser(selected)
    }
  }

  const updateUser = (fields) => {
    setUser(prev => ({ ...prev, ...fields }))
  }

  return (
    <UserContext.Provider value={{ user, updateUser, switchUser }}>
      {children}
    </UserContext.Provider>
  )
}

export const useUser = () => useContext(UserContext)