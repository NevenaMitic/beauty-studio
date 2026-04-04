export type Service = {
  _id: string
  name: string
  price: number
  duration: number
  category: string | Category
  status: "active" | "inactive"
  image: string
  discount?: number
  createdAt?: string
  updatedAt?: string
}

export type ServiceForm = Omit<Service, "_id"> & {
  _id?: string
}

export type Category = {
  _id: string
  name: string
  description: string
  image: string
}

export type Info = {
  address: string
  phone: string
  email: string
  workingHours: {
  [day: number]: {
    start: string
    end: string
  } | null
}
  image: string
  description: string
}

export type Appointment = {
  _id: string
  services: (string | Service)[]
  date: string
  time: string
  name: string
  phone: string
  email: string
  status: "pending" | "approved" | "rejected" | "cancelled"
  createdAt: string
}