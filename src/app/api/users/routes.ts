import * as userService from '../../../services/userService'
import { errorHandler } from '../../../utils/errorHandler'

export async function GET() {
  try {
    const users = await userService.findAll()
    return Response.json({ success: true, data: users })
  } catch (error) {
    return errorHandler(error, { status: 500 })
  }
}

export async function POST() {
  try {
    const users = await userService.findAll()
    return Response.json({ success: true, data: users })
  } catch (error) {
    return errorHandler(error, { status: 500 })
  }
}