import React, { useContext } from 'react'
import { AuthContext } from '../contexts/AuthContext'

const ProfilePage: React.FC = () => {
  const { user } = useContext(AuthContext)
  if (!user) return <p className="px-4 py-6">Please log in to view your profile.</p>
  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-4">Profile</h1>
      <div className="space-y-2">
        <div><span className="font-semibold">Email:</span> {user.email}</div>
        <div><span className="font-semibold">Name:</span> {user.name || 'N/A'}</div>
        <div><span className="font-semibold">Role:</span> {user.role}</div>
      </div>
    </div>
  )
}

export default ProfilePage