import officeDepartmentDivisionOptions from "../../../src/SampleOfficeDepartmentDivision.json"
import accountRolesOptions from "../../../src/SampleAccountRoles.json"
import { useFormik } from "formik"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Button } from "../ui/button"
import { Users, User, MonitorCog, Wrench } from "lucide-react"

const EditUserForm = ({ formik }) => {
    const officeDepartmentDivision = officeDepartmentDivisionOptions // Sample data for office/department/division options
    const accountRoles = accountRolesOptions // Sample data for account roles options
    
    const formSections = {
        "UserInformation": [
            {
                formikAccessor: "employeeID",
                label: "Employee ID",
                required: true,
            },
            {
                formikAccessor: "firstname",
                label: "First Name",
                required: true,
            },
            {
                formikAccessor: "middlename",
                label: "Middle Name",
                required: false,
            },
            {
                formikAccessor: "lastname",
                label: "Last Name",
                required: true,
            },
        ],
        accountCredentials: [
            {
                formikAccessor: "username",
                label: "LRA ONE Username",
                required: true,
            },
            {
                formikAccessor: "email",
                label: "LRA ONE Email Address",
                required: true,
            },
        ],
        accountdesignations: [
            {
                
                formikAccessor: "designation",
                label: "Designation",
                required: true,
            },
            {
                formikAccessor: "office_department_division",
                label: "Office/Department/Division",
                required: true,
                formInput: "select"
            },
            {
                formikAccessor: "role",
                label: "Account Roles",
                required: true,
                formInput: "select"
            }
        ]
    }
    return(
        <form onSubmit={formik.handleSubmit} className="space-y-2 p-4 -mx-4 max-h-[80vh] overflow-auto no-scrollbar" >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                <div className="space-y-6">
                        <div className="border border-gray-300 rounded-lg p-4 space-y-4">
                            <div className="flex flex-row justify-between items-center">
                                <p className="text-sm sm:text-lg font-google font-medium">User Information</p>
                            </div>
                            
                            <div className="flex flex-col space-y-4">
                                {
                                    formSections.UserInformation.map((field,index) => {
                                        const placeHolder = {
                                            employeeID: "0000001",
                                            firstname: "Enter First Name",
                                            middlename: "Enter Middle Name",
                                            lastname: "Enter Last Name",
                                        }

                                        return (
                                            <div  key={index} className="w-full font-google flex flex-col gap-1">
                                                <div className="flex justify-between">
                                                    <label htmlFor={field.formikAccessor} className="font-medium text-sm">{field.label}</label>
                                                    {
                                                        field.required && <p className="text-xs">Required</p>
                                                    }

                                                </div>
                                                <div>
                                                    <input
                                                        type="text"
                                                        id={field.formikAccessor}
                                                        name={field.formikAccessor}
                                                        value={formik.values[field.formikAccessor]}
                                                        onChange={formik.handleChange}
                                                        className="border border-gray-300 rounded-md px-3 py-2 w-full"
                                                        placeholder={placeHolder[field.formikAccessor]}
                                                    />
                                                </div>
                                        </div>
                                        )
                                    })
                                }
                            </div>
                        </div>
                        <div className="border border-gray-300 rounded-lg p-4 space-y-4">
                            <div className="flex flex-row justify-between items-center">
                                <p className="text-sm sm:text-lg font-google font-medium">Account Credentials</p>
                            </div>
                            <div className="flex flex-col space-y-4">
                                {
                                    formSections.accountCredentials.map((field,index) => {
                                        const placeHolder = {
                                            username: "Enter Registered LRA ONE Username",
                                            email: "Enter Registered LRA ONE Email Address",
                                            password: "Enter Registered LRA ONE Password",
                                        }

                                        return (
                                            <div key={index} className="w-full font-google flex flex-col gap-1">
                                                <div className="flex justify-between">
                                                    <label htmlFor={field.formikAccessor} className="font-medium text-sm">{field.label}</label>
                                                    {
                                                        field.required && <p className="text-xs">Required</p>
                                                    }

                                                </div>
                                                <div>
                                                    <input
                                                        type="text"
                                                        id={field.formikAccessor}
                                                        name={field.formikAccessor}
                                                        value={formik.values[field.formikAccessor]}
                                                        onChange={formik.handleChange}
                                                        className="border border-gray-300 rounded-md px-3 py-2 w-full"
                                                        placeholder={placeHolder[field.formikAccessor] || ""}
                                                    />
                                                </div>
                                            </div>
                                        )
                                    })
                                }
                            </div>
                        </div>
                </div>
                <div className="space-y-6">
                        <div className="border border-gray-300 rounded-lg p-4 space-y-4 row-span-2">
                            <div className="flex flex-row justify-between items-center">
                                <p className="text-sm sm:text-lg font-google font-medium">Account Designation</p>
                            </div>
                            <div className="flex flex-col space-y-4">
                                {
                                    formSections.accountdesignations.map((field, index) => (
                                        <div key={index} className="w-full font-google flex flex-col gap-1">
                                            <div className="flex justify-between">
                                                <label htmlFor={field.formikAccessor} className="font-medium text-sm">{field.label}</label>
                                                {
                                                    field.required && <p className="text-xs">Required</p>
                                                }

                                            </div>
                                            <div>
                                                {
                                                    field.formInput === "select" && field.formikAccessor === "office_department_division"? 
                                                        <Select value={formik.values.office_department_division} onValueChange={(value) => formik.setFieldValue("office_department_division", value)}>
                                                            <SelectTrigger className="w-full border border-gray-300 rounded-md px-3 py-5 text-base">
                                                                <SelectValue placeholder="Select Office/Department/Division" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {
                                                                    officeDepartmentDivision.map((option) => (
                                                                        <SelectItem key={option.id} value={option.name}>{option.name}</SelectItem>
                                                                    ))
                                                                }
                                                            </SelectContent>
                                                        </Select>
                                                    : 
                                                    field.formInput === "select" && field.formikAccessor === "role"?
                                                        <>
                                                        <p className="text-xs mb-2 text-gray-500">Select one role or access level of the user</p>
                                                        <div className="grid sm:grid-cols-1 grid-cols-1 gap-2 items-stretch">
                                                            {
                                                                accountRoles.map((option) => {
                                                                    const ICON_MAP = {
                                                                        User: User,
                                                                        Users: Users,
                                                                        Wrench: Wrench,
                                                                        MonitorCog: MonitorCog
                                                                    }
                                                                    const Icon = ICON_MAP[option.icon] || User;

                                                                    return(
                                                                        <label key={option.id} className="flex items-center h-full">
                                                                        <input type="radio" 
                                                                                id={option.name} 
                                                                                name="role" 
                                                                                value={option.name} 
                                                                                className="sr-only peer"
                                                                                checked={formik.values.role === option.name}
                                                                                onChange={formik.handleChange}/>
                                                                        <div className={option.checkedColor + "  border border-gray-300 rounded-md p-4 w-full h-full hover:cursor-pointer flex-1"}>
                                                                            <div className="flex flex-row gap-2 items-center justify-center sm:justify-start"> 
                                                                                <Icon className="h-5 w-5" size={20}/>
                                                                                <p className="font-medium text-lg">{option.name}</p>
                                                                            </div>
                                                                            <p className="text-gray-700 text-sm">{option.description}</p>
                                                                        </div>
                                                                    </label>
                                                                    )
                                                                })
                                                            }
                                                        </div>
                                                        </>
                                                    : <input
                                                        type="text"
                                                        id={field.formikAccessor}
                                                        name={field.formikAccessor}
                                                        value={formik.values[field.formikAccessor]}
                                                        onChange={formik.handleChange}
                                                        className="border border-gray-300 rounded-md px-3 py-2 w-full"
                                                        placeholder="Enter Account Designation"
                                                    />
                                                }
                                            </div>
                                        </div>
                                    ))
                                }
                            </div>
                        </div>
                    </div>
            </div>
        </form>
    )
}

export default EditUserForm