import { Dialog } from "radix-ui"
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog"
import { useFormik } from "formik"
import EditUserForm from "./EditUserForm"
import { Button } from "../ui/button"
import { useEffect } from "react"

const EditUser = ({user}) => {
    const formik = useFormik({
        initialValues: {
            employeeID: user.employeeID || "",
            firstname: user.firstname || "",
            middlename:user.middlename || "",
            lastname: user.lastname || "",
            username: user.username || "",
            email: user.email || "",
            designation: user.designation || "",
            office_department_division: user.office_department_division || "",
            role: user.role || "",
        },
        onSubmit: (values) => {
            console.log(values)
        }
    })

    return (
        <>
            <DialogHeader>
                <DialogTitle className="text-2xl font-bold">Edit User</DialogTitle>
                <DialogDescription className="text-sm text-gray-700 hidden lg:flex">
                        Edit an existing user in the system by modifying the form below. Please ensure that all required fields are completed accurately to update the user account successfully.
                </DialogDescription>
                <DialogDescription className="text-sm text-gray-700 lg:hidden flex sm:text-left text-center">
                        Edit an existing user in the system by modifying the form below.
                </DialogDescription>
            </DialogHeader>
            <EditUserForm formik={formik}/>
            <DialogFooter className="flex justify-end space-x-2 pt-4">
                    <DialogClose>
                        <Button variant="outline" size="lg">Cancel</Button>
                    </DialogClose>
                    <Button variant="default" size="lg" className="" onClick={() => formik.handleSubmit()}>Edit User</Button>
            </DialogFooter>

        </>
    )
}

export default EditUser

