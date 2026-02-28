import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

export type Product = {
  id: number
  title: string
  category: string
  price: number
  stock: number
}

export type User = {
  id: number
  firstName: string
  lastName: string
  email: string
  company?: {
    name: string
  }
}

export type Cart = {
  id: number
  userId: number
  total: number
  discountedTotal: number
  totalProducts: number
  totalQuantity: number
}

type ProductsResponse = {
  products: Product[]
}

type UsersResponse = {
  users: User[]
}

type CartsResponse = {
  carts: Cart[]
}

type ListParams = {
  limit?: number
}

type CreateUserPayload = {
  firstName: string
  lastName: string
  email: string
  companyName?: string
}

export const dashboardApi = createApi({
  reducerPath: "dashboardApi",
  baseQuery: fetchBaseQuery({ baseUrl: "https://dummyjson.com" }),
  tagTypes: ["Users"],
  endpoints: (builder) => ({
    getProducts: builder.query<ProductsResponse, ListParams | void>({
      query: (params) => ({
        url: "/products",
        params: { limit: params?.limit ?? 8 },
      }),
    }),
    getUsers: builder.query<UsersResponse, ListParams | void>({
      query: (params) => ({
        url: "/users",
        params: { limit: params?.limit ?? 6 },
      }),
      providesTags: ["Users"],
    }),
    getCarts: builder.query<CartsResponse, ListParams | void>({
      query: (params) => ({
        url: "/carts",
        params: { limit: params?.limit ?? 10 },
      }),
    }),
    createUser: builder.mutation<User, CreateUserPayload>({
      query: (body) => ({
        url: "/users/add",
        method: "POST",
        body: {
          firstName: body.firstName,
          lastName: body.lastName,
          email: body.email,
          company: body.companyName ? { name: body.companyName } : undefined,
        },
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data: createdUser } = await queryFulfilled

          dispatch(
            dashboardApi.util.updateQueryData("getUsers", { limit: 6 }, (draft) => {
              draft.users = [createdUser, ...draft.users]
            })
          )

          dispatch(
            dashboardApi.util.updateQueryData("getUsers", undefined, (draft) => {
              draft.users = [createdUser, ...draft.users]
            })
          )
        } catch {
          // Mutation failed; no cache changes needed.
        }
      },
    }),
  }),
})

export const {
  useGetProductsQuery,
  useGetUsersQuery,
  useGetCartsQuery,
  useCreateUserMutation,
} = dashboardApi
