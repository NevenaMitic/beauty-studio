export type Service = {
  id: string
  name: string
  price: number
  duration: number
  category: string
  status: "active" | "inactive"
  image: string
  discount?: number
}
export type Category = {
  id: string
  name: string
  description: string
  image: string
}