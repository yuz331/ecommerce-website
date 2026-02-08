import React, { useEffect, useState } from 'react'
import api from '../../api/api'

interface User {
  id: number
  email: string
  name?: string
  role: string
  createdAt: string
}

const UsersAdminPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([])
  const fetchUsers = async () => {
    const res = await api.get('/admin/users')
    setUsers(res.data)
  }
  useEffect(() => {
    fetchUsers()
  }, [])
  const updateRole = async (id: number, role: string) => {
    await api.put(`/admin/users/${id}/role`, { role })
    fetchUsers()
  }
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Manage Users</h2>
      <table className="w-full">
        <thead>
          <tr className="text-left">
            <th className="py-2">ID</th>
            <th className="py-2">Email</th>
            <th className="py-2">Name</th>
            <th className="py-2">Role</th>
            <th className="py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id} className="border-t">
              <td className="py-2">{user.id}</td>
              <td className="py-2">{user.email}</td>
              <td className="py-2">{user.name || '-'}</td>
              <td className="py-2 capitalize">{user.role.toLowerCase()}</td>
              <td className="py-2">
                <select value={user.role} onChange={e => updateRole(user.id, e.target.value)} className="border rounded p-1">
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default UsersAdminPage