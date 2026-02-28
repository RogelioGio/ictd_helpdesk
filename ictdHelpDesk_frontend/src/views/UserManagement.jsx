import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { flexRender, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Contact, Ellipsis, EllipsisVertical, Key, MonitorCog, Pencil, Plus, Shield, Trash, User, UserCog, Users, UserStarIcon, Wrench } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import sampleUsers from "../SampleUsers.json";
import DataTables from "@/components/UserManagement/TableContents";
import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import Adduser from "@/components/UserManagement/AddUser";
import EditUser from "@/components/UserManagement/EditUser";
import ResetingPasswordAlert from "@/components/UserManagement/ResetingPasswordAlert";
import DeleteUserAlert from "@/components/UserManagement/DeleteUserAlert";
import axiosClient from "@/AxiosClient";
import { set } from "date-fns";
import { AddUsersInputProvider } from "@/contexts/AddUsersInputContext";

export default function UserManagement() {
    const [allUsers, setAllUsers] = useState([]); 
    const [loading, setLoading] = useState(false); 
    const [open, setOpen] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [openResetPassword, setOpenResetPassword] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [activeRoleFilter, setActiveRoleFilter] = useState("all-user");

    const filterRoles = useMemo(() => {
        if(activeRoleFilter === "all-user") return allUsers;
        return allUsers.filter((user) => user.accountroles.id === parseInt(activeRoleFilter));
    },[activeRoleFilter, allUsers])

     const columns = useMemo(() => [
    {
        id:"select",
        header : ({ table }) => (
            <div className="flex items-center justify-center">
                <Checkbox checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")} onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} />
            </div>
        ),
        cell: ({ row }) => (
            <div className="flex items-center justify-center">
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                />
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
        accessorKey: "email",
        header: "Email",
    },
    {
        accessorKey: "username",
        header: "Username",
    },
    {
        accessorKey: "designation",
        header: "Designation",
    },
    {
        accessorKey: "office/department/division",
        header: "Office/Department/Division",
        cell: ({ row }) => {
            const officeDeptDiv = row.original["office_department_division"];
            return officeDeptDiv ? `${officeDeptDiv.name}` : "N/A";
        }
    },
    {
        accessorKey: "accountroles",
        header: "Role",
        cell: ({ row }) => {
            const role = row.original.accountroles;
            const badgeColor = {
                3: "bg-purple-100 text-purple-800",
                4: "bg-blue-100 text-blue-800",
                5: "bg-green-100 text-green-800",
                6: "bg-yellow-100 text-yellow-800",
            }
            return (
                <Badge variant="outline" className={badgeColor[role.id] || "bg-gray-100 text-gray-800"}>
                    {
                        role.id === 3 ? <MonitorCog className="w-4 h-4 mr-2" data-icon="inline-start"/> : 
                        role.id === 6 ? <User className="w-4 h-4 mr-2" data-icon="inline-start"/> :
                        role.id === 4 ? <Users className="w-4 h-4 mr-2" data-icon="inline-start"/> :
                        role.id === 5 ? <Wrench className="w-4 h-4 mr-2" data-icon="inline-start"/> : 
                        <UserStarIcon className="w-4 h-4 mr-2" data-icon="inline-start"/>
                    }
                    {role.name}
                </Badge>
            )
        }
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const user = row.original;
            return (
                <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="data-[state=open]:bg-muted text-muted-foreground flex size-8" size="icon">
                        <EllipsisVertical/>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-fit hover:cursor-pointer">
                    <DropdownMenuItem onSelect={() => {
                        setSelectedUser(user);
                        setOpenEdit(true);
                    }}>|
                        <Pencil className="w-4 h-4" data-icon="inline-start"/>
                        Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => {
                        setSelectedUser(user);
                        setOpenResetPassword(true);
                    }}>
                        <Key className="w-4 h-4" data-icon="inline-start"/>
                        Reset Password
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    
                    <DropdownMenuItem variant="destructive" onSelect={() => {
                        setSelectedUser(user);
                        setOpenDelete(true);
                    }}>
                        <Trash className="w-4 h-4" data-icon="inline-start"/>
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            )
        }
    }
], [])

    function fetchUsers() {
                setLoading(true)
            axiosClient.get('api/users')
                .then(({data}) => {
                    setAllUsers(data.data);
                    setLoading(false);
                })
                .catch(error => {
                    console.error("Error fetching users:", error);
                    setLoading(false);
                }).finally(() => {
                    setLoading(false);
                });
    }
    useEffect(() => {
        fetchUsers();
    }, []);

    const [visibleColumns, setVisibleColumns] = useState({})

    const table = useReactTable({
        columns,
        state: {
            columnVisibility: visibleColumns
        },
        onColumnVisibilityChange: setVisibleColumns
    })





    return (
        <div className="flex flex-1 flex-col">
                <div className="@container/main flex flex-1 flex-col gap-2">
                    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 flex-1">
                        <Tabs 
                        defaultValue="all-user" 
                        className="w-full flex-col justify-start gap-6 flex-1"
                        onValueChange={(value) => setActiveRoleFilter(value)}>
                            <div className="flex items-center justify-between px-4 lg:px-6">
                                <div className="flex flex-row gap-2">
                                        <label htmlFor="view-selector" className="sr-only">
                                    User Types
                                </label>
                                <Select defaultValue="all-users" onValueChange={(value) => setActiveRoleFilter(value)}>
                                    <SelectTrigger className="flex w-fit @4xl/main:hidden"
                                        size="sm"
                                        id="view-selector"
                                    >
                                        <SelectValue placeholder="Select User Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all-user">
                                            <Users className="w-4 h-4" data-icon="inline-start"/>
                                            All Users
                                        </SelectItem>
                                        <SelectItem value="3">
                                            <UserCog className="w-4 h-4" data-icon="inline-start"/>
                                            Admins
                                        </SelectItem>
                                        <SelectItem value="4">
                                            <Users className="w-4 h-4" data-icon="inline-start"/>
                                            Managers</SelectItem>
                                        <SelectItem value="5">
                                            <Shield className="w-4 h-4" data-icon="inline-start"/>
                                            Officers</SelectItem>
                                        <SelectItem value="6">
                                            <User className="w-4 h-4" data-icon="inline-start"/>
                                            Users</SelectItem>
                                    </SelectContent>
                                </Select>
                                <TabsList className="**:data-[slot=badge]:bg-muted-foreground/30 hidden **:data-[slot=badge]:size-5 **:data-[slot=badge]:rounded-full **:data-[slot=badge]:px-1 @4xl/main:flex">
                                    <TabsTrigger value="all-user" className="hover:cursor-pointer">
                                        <Contact className="w-4 h-4" data-icon="inline-start"/>
                                        All Users</TabsTrigger>
                                    <TabsTrigger value="3" className="hover:cursor-pointer">
                                        <MonitorCog className="w-4 h-4" data-icon="inline-start"/>
                                        Administrator</TabsTrigger>
                                    <TabsTrigger value="4" className="hover:cursor-pointer">
                                        <Users className="w-4 h-4" data-icon="inline-start"/>
                                        Managers</TabsTrigger>
                                    <TabsTrigger value="5" className="hover:cursor-pointer">
                                        <Wrench className="w-4 h-4" data-icon="inline-start"/>
                                        Officers</TabsTrigger>
                                    <TabsTrigger value="6" className="hover:cursor-pointer">
                                        <User className="w-4 h-4" data-icon="inline-start"/>
                                        Users</TabsTrigger>
                                </TabsList>
                                <div className="flex items-center gap-2">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="outline">
                                                    <span className="hidden lg:inline">Toggle Columns</span>
                                                    <span className="inline lg:hidden">Table</span>
                                                    <ChevronDown className="size-4 ml-1"/>
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-auto min-w-40 p-2">
                                                {
                                                    table.getAllColumns().filter((col) => typeof col.accessorFn !== "undefined" && col.getCanHide()).map((col) => {
                                                    return (
                                                            <DropdownMenuCheckboxItem 
                                                                key={col.id} 
                                                                className="capitalize" 
                                                                checked={col.getIsVisible()}
                                                                onCheckedChange={(checked) => {
                                                                    col.toggleVisibility(!!checked);
                                                                }}>
                                                                    {col.columnDef.header}   
                                                            </DropdownMenuCheckboxItem>
                                                        )
                                                    })
                                                }
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                </div>
                            </div>
                            <Dialog open={open} onOpenChange={setOpen}>
                                <DialogTrigger asChild>
                                        <Button className="flex items-center gap-2 hover:cursor-pointer" size="sm">
                                            <Plus className="w-4 h-4" />
                                            <span className="hidden @4xl/main:inline">Add User</span>
                                        </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-5xl">
                                        <Adduser setOpen={setOpen} fetchUsers={fetchUsers} />
                                </DialogContent>
                            </Dialog>

                        </div>
                        <TabsContent value={activeRoleFilter} className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6 justify-between">
                            <DataTables data={filterRoles} columns={columns} columnVisibility={visibleColumns} isLoading={loading} />
                        </TabsContent>

                        </Tabs>    
                    </div>
                </div>


            <EditUser fetchUser={fetchUsers} open={openEdit} setOpen={setOpenEdit} user={selectedUser} />
            <ResetingPasswordAlert user={selectedUser} fetchUser={fetchUsers} open={openResetPassword} setOpen={setOpenResetPassword}/>
            <DeleteUserAlert user={selectedUser} setOpen={setOpenDelete} fetchUser={fetchUsers} open={openDelete}/>
            
        </div>
    );
}

