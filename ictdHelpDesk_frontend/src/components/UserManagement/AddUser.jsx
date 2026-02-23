import { Dialog } from "radix-ui"
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog"
import { Separator } from "../ui/separator"
import AdduserForm from "./AddUserForm"
import { Button } from "../ui/button"
import { useFormik } from "formik"

const AddUser = () => {
      const formik = useFormik({
        initialValues: {
            employeeID: "",
            firstname: "",
            middlename:"",
            lastname: "",
            username: "",
            email: "",
            password: "",
            designation: "",
            office_department_division: "",
            accountroles: "",
        },
        onSubmit: (values) => {
            console.log(values)
        }
    })



    return (
        <>
            <DialogHeader>
                <DialogTitle className="text-2xl font-bold">Add User</DialogTitle>
                <DialogDescription className="text-sm text-gray-700 hidden lg:flex">
                        Add a new user to the system by filling out the form below. Please ensure that all required fields are completed accurately to create the user account successfully.
                </DialogDescription>
                <DialogDescription className="text-sm text-gray-700 lg:hidden flex sm:text-left text-center">
                        Add a new user to the system by filling out the form below.
                </DialogDescription>
                <AdduserForm formik={formik}/>
                <DialogFooter className="flex justify-end space-x-2 pt-4">
                        <DialogClose>
                            <Button variant="outline" size="lg">Cancel</Button>
                        </DialogClose>
                        <Button variant="default" size="lg" className="" onClick={() => formik.handleSubmit()}>Add User</Button>
                </DialogFooter>
            </DialogHeader>
        </>
    )
}

export default AddUser