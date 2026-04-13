import ContentBreakDown from "./ServiceSatifcation/ContentBreakDown";
import ContentList from "./ServiceSatifcation/ContentList";
import HeaderGraph from "./ServiceSatifcation/HeaderGraph";

const ServeiceStatisfaction = () => {
    return (
        <div className="flex flex-col gap-4 h-full min-h-0 max-h-full flex-1">
            {
                <>
                    <HeaderGraph/>
                    <ContentBreakDown/>
                    <ContentList/>
                </>
            }
        </div>
    )
}

export default ServeiceStatisfaction;

