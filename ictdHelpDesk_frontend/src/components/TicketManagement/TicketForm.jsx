import { useAddTicketInput } from "@/contexts/AddTicketInputContext"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

const TicketForm = ({formik}) => {
    const {activityOptions, activitySpecificationOptions} = useAddTicketInput(); 
    console.log('activityOptions', activityOptions);

    return (
        <form onSubmit={formik.handleSubmit} className="space-y-2 p-4 -mx-4 max-h-[80vh] overflow-auto no-scrollbar" >
            <div className="flex flex-col space-y-4">
                <div className="border border-gray-300 rounded-lg p-4 space-y-4">
                    <div className="flex flex-row justify-between items-center">
                        <p className="text-sm sm:text-lg font-google font-medium">Ticket Information</p>
                    </div>

                    <div className="flex flex-col space-y-4">
                        {
                            formSection.ticketinformation.map((field, index) => {
                                const placeholder = {
                                    'activity': 'e.g. Hardware Issue, Software Issue, Network Issue',
                                    'activitySpecification': 'e.g. Laptop not turning on, Unable to connect to Wi-Fi',
                                    'assetNumber': 'e.g. ASSET-12345',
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
                                                    {
                                                        field.formikAccessor === 'activity' ? (
                                                        <Select>
                                                            <SelectTrigger className="w-full border border-gray-300 rounded-md px-3 py-5">
                                                                <SelectValue placeholder={placeholder.activity} />
                                                                <SelectContent>
                                                                    {  activityOptions.length > 0 ?
                                                                        activityOptions.map((option, index) => (
                                                                        <SelectItem key={index} value={option}>{option}</SelectItem>)):
                                                                        <SelectItem value="N/A">No options available</SelectItem>
                                                                    }
                                                                </SelectContent>
                                                            </SelectTrigger>
                                                        </Select>) :
                                                        field.formikAccessor === 'activitySpecification' ? (
                                                            <Select>
                                                                <SelectTrigger className="w-full border border-gray-300 rounded-md px-3 py-5">
                                                                    <SelectValue placeholder={placeholder.activitySpecification} />
                                                                    <SelectContent>
                                                                        {activitySpecificationOptions.length > 0 ?   
                                                                            activitySpecificationOptions.map((option, index) => (
                                                                                <SelectItem key={index} value={option}>{option}</SelectItem>
                                                                            )) : (
                                                                            <SelectItem value="N/A">No options available</SelectItem>
                                                                        )}
                                                                    </SelectContent>
                                                                </SelectTrigger>
                                                            </Select>
                                                        ) :
                                                        <input
                                                        type="text"
                                                        id={field.formikAccessor}
                                                        name={field.formikAccessor}
                                                        value={formik.values[field.formikAccessor]}
                                                        onChange={formik.handleChange}
                                                        className="border border-gray-300 rounded-md px-3 py-2 w-full"
                                                        placeholder={placeholder[field.formikAccessor]}
                                                    />
                                                    }
                                                    
                                                </div>
                                        </div>
                                )
                            })
                        }
                    </div>
                </div>
                <div className="border border-gray-300 rounded-lg p-4 space-y-4">
                    <div className="flex flex-row justify-between items-center">
                        <p className="text-sm sm:text-lg font-google font-medium">Additional Details</p>
                    </div>

                    <div className="flex flex-col space-y-4">
                        {
                            formSection.additionaldetails.map((field, index) => {
                                const placeholder = {
                                    'description': 'e.g. The user is experiencing issues with their laptop not turning on.',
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
                                                        placeholder={placeholder[field.formikAccessor]}
                                                    />
                                                </div>
                                        </div>
                                )
                            })
                        }
                    </div>
                </div>
            </div>
        </form>
    )
} 
export default TicketForm;

const formSection = {
    ticketinformation: [
        {
            formikAccessor: "activity",
            label: "Ticket Activity",
            require: true,
        },
        {
            formikAccessor: "activitySpecification",
            label: "Activity Specification",
            require: true,
        },
        {
            formikAccessor: "assetNumber",
            label: "Asset Number",
            require: true,
        },
    ],
    additionaldetails: [
        {
            formikAccessor: "description",
            label: "Description",
            require: false,
        }
    ],
}

