import { use, useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Checkbox } from "../ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import axiosClient from "@/AxiosClient";
import { Button } from "../ui/button";

const AssignTicket = ({ ticket, fetchTicket, open, setOpen, assignedOfficer = [] }) => {
    const [data, setData] = useState([]);
    const [assigned, setAssigned] = useState([]);
    const columns = useMemo(() => [
        {
            id: "select",
            header: ({ table }) => (
                <div className="flex items-center justify-center">
                    <Checkbox checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")} onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} />
                </div>
            ),
            cell: ({ row }) => (
                <div className="flex items-center justify-center">
                    <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} />
                </div>
            )
        },
        {
            accessorKey: "employeeID",
            header: "Employee ID",
        },
        {
            id: "fullname",
            header: "Full Name",
            cell: ({ row }) => {
                const { firstName, middleName, lastName } = row.original;
                const middleInitials = middleName ? `${middleName.charAt(0)}.` : "";
                return `${firstName} ${middleInitials} ${lastName}`;
            }
        },
        {
            accessorKey: "office_department_division",
            header: "Office/Department/Division",
            cell: ({ cell }) => {
                const { office_department_division } = cell.row.original;
                return 
                <div>
                    <p>{office_department_division.name}</p>
                    <p className="text-xs text-gray-400">{office_department_division.office.name}</p>
                </div>
            }
        },
        {
            accessorKey: "accountroles",
            header: "Role",
            cell: ({ cell }) => {
                const { accountroles } = cell.row.original;
                return accountroles.name;
            }
        }

    ], [])

    const table = useReactTable({
        data: data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getRowId: (row) => row.id,
    })

    const getOfficers = () => {
        axiosClient.get('api/users/role/5')
        .then(({data}) => {
            setData(data.data)
            
        })
        .catch((error) => {
            console.error('Error fetching officers:', error);
            toast.error("Failed to fetch officers. Please try again later.")
        })
    }

    useEffect(() => {
        if (open) {
            getOfficers();
        }
    }, [open])

    useEffect(() => {
        console.log(assignedOfficer)
    },[assignedOfficer])

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-5xl">
                <DialogHeader>
                        <DialogTitle className="text-2xl font-bold">Assign Ticket</DialogTitle>
                        <DialogDescription className="text-sm text-gray-700 hidden lg:flex">
                                Assign an existing ticket to a user by modifying the form below. Please ensure that all required fields are completed accurately to assign the ticket successfully.
                        </DialogDescription>
                        <DialogDescription className="text-sm text-gray-700 lg:hidden flex sm:text-left text-center">
                                Assign an existing ticket to a user by modifying the form below.
                        </DialogDescription>
                </DialogHeader>
                <div className="overflow-hidden rounded-lg border">
                    <Table>
                        <TableHeader className="bg-muted sticky top-0 z-10">
                            {
                                table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => (
                                            <TableHead key={header.id}>
                                                {
                                                    header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())
                                                }
                                            </TableHead>
                                        ))}         
                                    </TableRow>
                                ))
                            }
                        </TableHeader>
                        <TableBody>
                            {
                                table.getRowModel().rows.length ?
                                table.getRowModel().rows.map((row) => (
                                    <TableRow key={row.id}>
                                        {
                                            row.getVisibleCells().map((cell) => (
                                                <TableCell key={cell.id}>
                                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                </TableCell>
                                            ))}
                                    </TableRow>
                                )) : null
                            }
                        </TableBody>
                    </Table>
                </div>
            <DialogFooter>
                <div className="flex flex-1 justify-between">
                    <div>
                        <p className="text-sm text-slate-500">{table.getSelectedRowModel().rows.length} selected officers</p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="default">
                            Assign Officer
                        </Button>
                    </div>
                </div>
            </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default AssignTicket;