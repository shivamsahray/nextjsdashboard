"use client"

import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, Loader2, RefreshCw, Users } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { AddUserSheet } from "@/components/dashboard/add-user-sheet"
import { DataTable } from "@/components/dashboard/data-table"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  useGetCartsQuery,
  useGetProductsQuery,
  useGetUsersQuery,
  type Cart,
} from "@/lib/services/dashboard-api"

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

type OrderRow = {
  id: number
  userId: number
  items: number
  amount: number
  discountedAmount: number
}

type CustomerRow = {
  id: number
  name: string
  email: string
  company: string
}

const orderColumns: ColumnDef<OrderRow>[] = [
  {
    accessorKey: "id",
    header: "Order ID",
  },
  {
    accessorKey: "userId",
    header: "User",
    cell: ({ row }) => `U-${row.original.userId}`,
  },
  {
    accessorKey: "items",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="h-auto px-0"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Items
        <ArrowUpDown className="size-3.5" />
      </Button>
    ),
  },
  {
    accessorKey: "amount",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="h-auto px-0"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Total
        <ArrowUpDown className="size-3.5" />
      </Button>
    ),
    cell: ({ row }) => currency.format(row.original.amount),
  },
  {
    accessorKey: "discountedAmount",
    header: "Discounted",
    cell: ({ row }) => currency.format(row.original.discountedAmount),
  },
]

const customerColumns: ColumnDef<CustomerRow>[] = [
  {
    accessorKey: "id",
    header: "Customer ID",
    cell: ({ row }) => `C-${row.original.id}`,
  },
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "company",
    header: "Company",
  },
]

function mapOrders(carts: Cart[] | undefined): OrderRow[] {
  if (!carts?.length) {
    return []
  }

  return carts.map((cart) => ({
    id: cart.id,
    userId: cart.userId,
    items: cart.totalProducts,
    amount: cart.total,
    discountedAmount: cart.discountedTotal,
  }))
}

export function DashboardPage() {
  const {
    data: productsData,
    isLoading: isProductsLoading,
    isFetching: isProductsFetching,
    refetch: refetchProducts,
  } = useGetProductsQuery({ limit: 8 })

  const {
    data: usersData,
    isLoading: isUsersLoading,
    isFetching: isUsersFetching,
    refetch: refetchUsers,
  } = useGetUsersQuery({ limit: 6 })

  const {
    data: cartsData,
    isLoading: isCartsLoading,
    isFetching: isCartsFetching,
    refetch: refetchCarts,
  } = useGetCartsQuery({ limit: 10 })

  const orders = React.useMemo(() => mapOrders(cartsData?.carts), [cartsData?.carts])
  const customers = React.useMemo(
    () =>
      (usersData?.users ?? []).map((user) => ({
        id: user.id,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        company: user.company?.name ?? "-",
      })),
    [usersData?.users]
  )

  const totalRevenue = React.useMemo(
    () => orders.reduce((sum, order) => sum + order.amount, 0),
    [orders]
  )

  const totalOrders = orders.length
  const totalCustomers = usersData?.users.length ?? 0
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

  const salesTrend = orders.map((order) => ({
    label: `#${order.id}`,
    amount: order.amount,
    discounted: order.discountedAmount,
  }))

  const inventoryData =
    productsData?.products.map((product) => ({
      name: product.title.split(" ").slice(0, 2).join(" "),
      stock: product.stock,
      price: product.price,
    })) ?? []

  const isLoading = isProductsLoading || isUsersLoading || isCartsLoading
  const isRefreshing = isProductsFetching || isUsersFetching || isCartsFetching

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="flex flex-col gap-4 rounded-2xl border bg-white p-6 shadow-xs md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Main Dashboard</h1>
            <p className="text-muted-foreground text-sm">
              Next.js + RTK Query + React Hook Form + shadcn/radix integration
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => {
                void refetchProducts()
                void refetchUsers()
                void refetchCarts()
              }}
              disabled={isRefreshing}
            >
              <RefreshCw className={`size-4 ${isRefreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <AddUserSheet />
          </div>
        </header>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center rounded-2xl border bg-white">
            <Loader2 className="size-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total Revenue</CardDescription>
                  <CardTitle className="text-2xl">{currency.format(totalRevenue)}</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  Carts API se derived total
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total Orders</CardDescription>
                  <CardTitle className="text-2xl">{totalOrders}</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">Live carts count</CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Customers</CardDescription>
                  <CardTitle className="text-2xl">{totalCustomers}</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  <span className="inline-flex items-center gap-1">
                    <Users className="size-4" />
                    Users endpoint
                  </span>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Avg. Order Value</CardDescription>
                  <CardTitle className="text-2xl">{currency.format(averageOrderValue)}</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  Revenue / total orders
                </CardContent>
              </Card>
            </section>

            <section className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Sales Trend</CardTitle>
                  <CardDescription>Order totals vs discounted totals</CardDescription>
                </CardHeader>
                <CardContent className="h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={salesTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="label" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="amount" stroke="#0f172a" strokeWidth={2} />
                      <Line type="monotone" dataKey="discounted" stroke="#0ea5e9" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Inventory Snapshot</CardTitle>
                  <CardDescription>Top products stock and pricing</CardDescription>
                </CardHeader>
                <CardContent className="h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={inventoryData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="stock" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </section>

            <section className="grid gap-4 xl:grid-cols-1">
              <Card>
                <CardHeader>
                  <CardTitle>Orders Table</CardTitle>
                  <CardDescription>
                    TanStack table + shadcn table rendering + sorting/pagination
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <DataTable columns={orderColumns} data={orders} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Customers List</CardTitle>
                  <CardDescription>Live users list from API and local add flow</CardDescription>
                </CardHeader>
                <CardContent>
                  <DataTable columns={customerColumns} data={customers} />
                </CardContent>
              </Card>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
