// services/userService.ts
import * as userRepo from '../repositories/userRepository'

export const findAll = async () => {
  return await userRepo.findAll()
}

export const findById = async (id: number) => {
  const user = await userRepo.findById(id)
  if (!user) throw new Error('User not found')
  return user
}

export const create = async (user: any) => {
  return await userRepo.create(user)
}

export const update = async (id: number) => {
  const user = await userRepo.findById(id)
  if (!user) throw new Error('User not found')
  return user
}
