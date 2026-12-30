import { Icon } from "@iconify/react/dist/iconify.js";
import { Link } from "react-router-dom";

export default function HomeNavigationButton({pos}: { pos: {x?: number, y?: number, xi?: number, yi?: number} }) {

    return (
        <Link style={{
            position: 'fixed',
            top: pos.y != undefined ? pos.y : 'auto',
            right: pos.xi != undefined ? pos.xi : 'auto',
            left: pos.x != undefined ? pos.x : 'auto',
            bottom: pos.yi != undefined ? pos.yi : 'auto',
            zIndex: 1000
        }} to="/">
            <button className="size-10 bg-bg-primary text-white rounded-full shadow-lg hover:shadow-xl transition-shadow duration-200 flex items-center justify-center">
                <Icon icon="iconamoon:home-fill" className="text-primary text-xl" />
            </button>
        </Link>
    );
}