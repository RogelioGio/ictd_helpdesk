import { use, useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Checkbox } from "../ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import axiosClient from "@/AxiosClient";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { toast } from "sonner";

const AssignTicket = ({ ticket, fetchTicket, refreshTicket, open, setOpen, assignedOfficer = [] }) => {
    const [data, setData] = useState([]);;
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
                const row  = cell.row.original;
                return row.office_department_division.name
            }
        },
        {
            accessorKey: "accountroles",
            header: "Role",
            cell: ({ cell }) => {
                const { accountroles } = cell.row.original;
                return <Badge variant="outline" className="w-max">
                    {accountroles.name}
                </Badge>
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
        axiosClient.get('api/responders')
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
        console.log("Assigned officers:", assignedOfficer);
        if(Array.isArray(assignedOfficer)) {
            const initialSelection = assignedOfficer.reduce((acc, row) => {
                acc[row.id] = true;
                return acc;
            }, {})
            table.setRowSelection(initialSelection);
        } else {
            const initialSelection = {};
            table.setRowSelection(initialSelection);
        }

    }, [open])

    const handleAssign = () => {
        const assignedIds = table.getSelectedRowModel().rows.map(row => row.original.id);
        const req = axiosClient.patch(`api/tickets/${ticket.id}/assign`, {
                "assigned_to" : assignedIds
            })

        toast.promise( req, {
            loading: "Assigning officers...",
            success: (data) => {
                setOpen(false);
                if (refreshTicket) {
                    refreshTicket(ticket.id);
                } else if (fetchTicket) {
                    fetchTicket(ticket.id);
                }
                return "Officers assigned successfully!";
            },
            error: (error) => {
                console.error("Error assigning officers:", error);
                return "Failed to assign officers.";
            }
        })
    }

    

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
                        <p className="text-sm text-slate-500">{table.getSelectedRowModel().rows.length} selected or assigned officers</p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="default" onClick={handleAssign} disabled={!table.getSelectedRowModel().rows.length}>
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